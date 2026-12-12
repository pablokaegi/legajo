import { puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { error, redirect, fail } from '@sveltejs/kit';
import {
  listarVotos,
  listarGrupos,
  guardarGrupos,
  eliminarGrupos,
  puedeGestionarSesion,
  modoDe,
  rolesPreviosDelCurso,
  evaluarGrupos,
  EVALUACIONES,
  type EvaluacionAgrupacion
} from '$lib/server/services/agrupamientos.js';
import { analizarRelacionesSociales } from '$lib/server/agrupamientos/analizar.js';
import { generarUbicacion } from '$lib/server/agrupamientos/ubicacion.js';
import {
  asignarRoles,
  ROLES,
  ROLES_TUTORIA,
  type ContextoRoles,
  type RolId
} from '$lib/server/agrupamientos/roles.js';
import { generarTutorias, type MiembroTutoria } from '$lib/server/agrupamientos/tutoria.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import { nombresVisibles, padronActivo } from '$lib/server/agrupamientos/muestra.js';
import { votosActivos } from '$lib/server/agrupamientos/seguimiento.js';
import { matriculaComprobada, obtenerConducta, obtenerNotasMoodle } from '$lib/server/services/perfilAlumnos.js';
import { generarEmparejamientos } from '$lib/server/agrupamientos/emparejar.js';
import { generarGruposEquilibrados } from '$lib/server/agrupamientos/gruposTrabajo.js';
import {
  construirGrafo,
  agruparAlAzar,
  distribuirSerpentina,
  mejorarConApoyo
} from '$lib/server/agrupamientos/grafo.js';
import type { AlumnoRef } from '$lib/server/agrupamientos/tipos.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
  const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'ver');
  if (sesion.tipo !== 'legado' || !(await puedeVerEvidenciasDeGabinete(usuarioId,sesion.cursoMoodleId)))
    redirect(303,'/agrupamientos/'+sesion.id);
  const id = sesion.id;
  const puedeGestionar = await puedeGestionarSesion(usuarioId, sesion);
  const modo = modoDe(sesion);

  const roster = nombresVisibles(padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId)));
  const votos = votosActivos(await listarVotos(id), roster);
  const grafo = construirGrafo(votos, roster, modo);

  const tamRaw = parseInt(url.searchParams.get('tamano') ?? '4', 10);
  const tamano = isNaN(tamRaw) ? 4 : Math.max(2, Math.min(6, tamRaw));
  const semRaw = parseInt(url.searchParams.get('semilla') ?? '', 10);
  const semilla = isNaN(semRaw) ? id : semRaw;

  const afinidad = generarEmparejamientos(grafo, { tamano });
  const heterogeneo = generarGruposEquilibrados(grafo, { tamano });
  const aleatorio = agruparAlAzar(grafo, tamano, semilla);
  const guardados = await listarGrupos(sesion, roster);

  // Modo rendimiento: se calcula sólo cuando se pide (consulta notas de Moodle).
  let rendimiento: {
    grupos: { id: number; nombre: string; nota: number | null }[][];
    sinNota: number;
  } | null = null;
  let tutoria: MiembroTutoria[][] | null = null;

  if (url.searchParams.get('rendimiento') === '1') {
    const alumnos = grafo.alumnos;
    const notas = await obtenerNotasMoodle(sesion.cursoMoodleId, alumnos.map((a) => a.id));
    const conNota = alumnos.map((a) => ({ id: a.id, nombre: a.nombre, nota: notas.get(a.id) ?? null }));
    // Ordenar por nota desc (los sin nota al final), repartir en serpiente sin
    // juntar bloqueos, y ajustar dentro de cada franja de nota para que nadie
    // quede sin ningún vínculo en su grupo.
    const ordenados = [...conNota].sort((a, b) => (b.nota ?? -1) - (a.nota ?? -1) || a.id - b.id);
    const conN = ordenados.filter((a) => a.nota != null).length;
    const franja = new Map<number, string>();
    ordenados.forEach((a, i) => {
      franja.set(a.id, a.nota == null ? 'sin' : String(Math.floor((i * 3) / Math.max(1, conN))));
    });
    const repartidos = distribuirSerpentina(ordenados, tamano, grafo.bloqueado);
    rendimiento = {
      grupos: mejorarConApoyo(repartidos, (aid) => franja.get(aid) ?? 'sin', grafo),
      sinNota: conNota.filter((a) => a.nota == null).length
    };
    // Tutoría entre pares (PALS) con las mismas notas.
    tutoria = generarTutorias(conNota, grafo);
  }

  // Ubicación inclusiva en bancos.
  const analisis = analizarRelacionesSociales(grafo);
  const ubicacion = generarUbicacion(grafo, analisis);

  // Roles rotativos (vista previa; al guardar se recalculan igual en el servidor).
  const ctxRoles = await contextoRoles(sesion.cursoMoodleId, analisis);
  const rolesDe = (grupos: AlumnoRef[][]) => {
    const r: Record<number, RolId> = {};
    for (const gr of asignarRoles(grupos, ctxRoles)) for (const m of gr) r[m.id] = m.rol;
    return r;
  };
  const roles: Record<string, Record<number, RolId>> = {
    afinidad: rolesDe(afinidad.map((x) => x.miembros)),
    heterogeneo: rolesDe(heterogeneo.map((x) => x.miembros)),
    aleatorio: rolesDe(aleatorio),
    ...(rendimiento ? { rendimiento: rolesDe(rendimiento.grupos) } : {})
  };

  // Conducta (datos de legajo, consulta local rápida) — para el perfil del curso.
  const conductaMap = await obtenerConducta(sesion.cursoMoodleId, roster.map((a) => a.id));
  const conducta = roster.map((a) => ({ ...a, ...conductaMap.get(a.id)! }));

  return {
    sesion: { id: sesion.id, titulo: sesion.titulo, cursoNombre: sesion.cursoNombre, cursoMoodleId: sesion.cursoMoodleId },
    roster, modo, totalVotos: votos.length, tamano, semilla,
    afinidad, heterogeneo, aleatorio, rendimiento, tutoria, ubicacion, roles,
    rolesInfo: [...ROLES, ...ROLES_TUTORIA],
    conducta, guardados, puedeGestionar,
    bloqueos: grafo.paresBloqueados.length
  };
};

async function contextoRoles(
  cursoMoodleId: number,
  analisis: ReturnType<typeof analizarRelacionesSociales>
): Promise<ContextoRoles> {
  return {
    acompanar: new Set(analisis?.paraAcompanar.map((p) => p.id) ?? []),
    referentes: new Set(analisis?.referentes.map((r) => r.id) ?? []),
    previos: await rolesPreviosDelCurso(cursoMoodleId).catch(() => new Map())
  };
}

const MODOS = new Set(['afinidad', 'rendimiento', 'heterogeneo', 'aleatorio', 'manual', 'ubicacion', 'tutoria']);

export const actions: Actions = {
  guardar: async ({ request, locals, params }) => {
    const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'gestionar');
    if (sesion.tipo !== 'legado' || !(await puedeVerEvidenciasDeGabinete(usuarioId,sesion.cursoMoodleId)))
      error(403,'La distribución oficial se gestiona desde el curso.');
    const fd = await request.formData();
    const nombre = ((fd.get('nombre') as string)?.trim() || 'Agrupación').slice(0, 200);
    const modoRaw = (fd.get('modo') as string) || 'afinidad';
    const modo = MODOS.has(modoRaw) ? modoRaw : 'manual';

    // Solo alumnos del curso, cada uno una vez, con el nombre del padrón.
    const roster = padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId));
    if (roster.length === 0) return fail(503, { error: 'No se pudo obtener la lista del curso.' });
    const porId = new Map(roster.map((a) => [a.id, a]));

    // En tutoría el papel (tutor/tutorado) viene de la vista; se acepta solo de una lista cerrada.
    const ROLES_TUT = new Set(['tutor', 'tutorado', 'par']);
    let grupos: (AlumnoRef & { rol?: RolId })[][] = [];
    try {
      const parsed = JSON.parse((fd.get('gruposJson') as string) ?? '[]');
      if (!Array.isArray(parsed)) return fail(400, { error: 'Datos de agrupación inválidos.' });
      const usados = new Set<number>();
      for (const g of parsed) {
        if (!Array.isArray(g)) continue;
        const miembros: (AlumnoRef & { rol?: RolId })[] = [];
        for (const m of g as { id?: unknown; rol?: unknown }[]) {
          const a = porId.get(Number(m?.id));
          if (!a || usados.has(a.id)) continue;
          usados.add(a.id);
          const rol = modo === 'tutoria' && typeof m?.rol === 'string' && ROLES_TUT.has(m.rol)
            ? (m.rol as RolId)
            : undefined;
          miembros.push(rol ? { ...a, rol } : a);
        }
        if (miembros.length > 0) grupos.push(miembros);
      }
    } catch {
      return fail(400, { error: 'Datos de agrupación inválidos.' });
    }
    if (grupos.length === 0) return fail(400, { error: 'No hay grupos para guardar.' });

    // Roles: se recalculan acá (mismo algoritmo que la vista previa), nunca se
    // toman del formulario.
    let aGuardar: (AlumnoRef & { rol?: RolId })[][] = grupos;
    if (fd.get('conRoles') === '1' && modo !== 'ubicacion' && modo !== 'tutoria') {
      const votos = votosActivos(await listarVotos(sesion.id), roster);
      const grafo = construirGrafo(votos, roster, modoDe(sesion));
      const ctx = await contextoRoles(sesion.cursoMoodleId, analizarRelacionesSociales(grafo));
      aGuardar = asignarRoles(grupos, ctx);
    }
    const colRaw = parseInt(fd.get('columnas')?.toString() ?? '', 10);
    const meta = modo === 'ubicacion' && !isNaN(colRaw) ? { columnas: Math.max(1, Math.min(6, colRaw)) } : null;

    if (!(await guardarGrupos(sesion, nombre, modo, aGuardar, meta))) return cambioDeSesion();
    return { ok: true };
  },

  // Evaluación local: después de usar la agrupación, ¿cómo funcionó?
  evaluar: async ({ request, locals, params }) => {
    const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'gestionar');
    if (sesion.tipo !== 'legado' || !(await puedeVerEvidenciasDeGabinete(usuarioId,sesion.cursoMoodleId)))
      error(403,'La distribución oficial se gestiona desde el curso.');
    const fd = await request.formData();
    const grupoId = Number(fd.get('grupoId'));
    const ev = fd.get('evaluacion')?.toString() ?? '';
    const evaluacion = (EVALUACIONES as string[]).includes(ev) ? (ev as EvaluacionAgrupacion) : null;
    const nota = (fd.get('nota')?.toString().trim() || '').slice(0, 1000) || null;
    if (!Number.isSafeInteger(grupoId) || grupoId <= 0) return fail(400, { error: 'Agrupación inválida.' });
    const roster = padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId));
    if (!(await evaluarGrupos(sesion, roster, grupoId, evaluacion, evaluacion ? nota : null))) return cambioDeSesion();
    return { ok: true };
  },

  eliminar: async ({ request, locals, params }) => {
    const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'gestionar');
    if (sesion.tipo !== 'legado' || !(await puedeVerEvidenciasDeGabinete(usuarioId,sesion.cursoMoodleId)))
      error(403,'La distribución oficial se gestiona desde el curso.');
    const fd = await request.formData();
    const grupoId = Number(fd.get('grupoId'));
    if (!Number.isSafeInteger(grupoId) || grupoId <= 0) return fail(400, { error: 'Agrupación inválida.' });
    const roster = padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId));
    if (!(await eliminarGrupos(sesion, roster, grupoId))) return cambioDeSesion();
    return { ok: true };
  }
};

function cambioDeSesion() {
  return fail(409, { error: 'La agrupación cambió o ya no está disponible. Actualizá la página.' });
}
