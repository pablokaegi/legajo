import { and, desc, eq, inArray, or, sql, getTableColumns } from 'drizzle-orm';
import { randomBytes, randomUUID } from 'node:crypto';
import { listarVotos } from '../agrupamientos/cierre.js';
export { listarVotos, registrarVoto } from '../agrupamientos/cierre.js';
import { divisionDe, gestionaBancos } from '../agrupamientos/divisiones.js';
import type { AgrupamientoSesion } from '../db/schema.js';
import { hoyDeClase } from '../../informes/fecha.js';
import { db } from '../db/index.js';
import { agrupamientoSesiones, agrupamientoVotos, agrupamientoGrupos } from '../db/schema.js';
import { analizarRelacionesSociales } from '../agrupamientos/analizar.js';
import { construirGrafo, type ModoVoto } from '../agrupamientos/grafo.js';
import { ROL_POR_ID, type RolId } from '../agrupamientos/roles.js';
import { gruposLegado } from '../agrupamientos/seguimiento.js';
import { esAdmin, puedeEvaluarCurso, puedeGestionarPreceptoriaCurso, veTodasLasSesionesDeCurso } from './authz.js';
import type { AlumnoRef } from '../agrupamientos/tipos.js';

const camposSesion={...getTableColumns(agrupamientoSesiones),
  fecha:sql<string>`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`};

// ─── Control de acceso ────────────────────────────────────────────────────────
// Los sociogramas son datos sensibles de menores (quién eligió o rechazó a quién).
// El permiso de gestionar no otorga acceso a las respuestas individuales.
export async function puedeVerSesion(uid:number, s:AgrupamientoSesion) {
  if (await veTodasLasSesionesDeCurso(uid,s.cursoMoodleId)) return true;
  return puedeGestionarSesion(uid,s);
}

export async function puedeGestionarSesion(uid:number, s:AgrupamientoSesion) {
  if (s.tipo==='bancos') {
    const division=await divisionDe(s.cursoMoodleId);
    return !!division && division.id===s.divisionId && division.cursoBaseId===s.cursoMoodleId && gestionaBancos(uid,division);
  }
  if (s.tipo==='legado' && await puedeGestionarPreceptoriaCurso(uid,s.cursoMoodleId)) return true;
  return await esAdmin(uid) || (s.createdBy===uid && await puedeEvaluarCurso(uid,s.cursoMoodleId));
}

// ─── Sesiones ─────────────────────────────────────────────────────────────────

export async function listarSesiones(
  filtros: { estado?: string; usuarioId: number; cursosPermitidos: number[] | null; cursosSupervisados: number[] | null; divisiones:number[] }
) {
  if (filtros.cursosPermitidos?.length === 0) return [];
  const conditions = [];
  if (filtros.estado) conditions.push(eq(agrupamientoSesiones.estado, filtros.estado));
  if (filtros.cursosPermitidos) {
    conditions.push(inArray(agrupamientoSesiones.cursoMoodleId, filtros.cursosPermitidos));
  }
  if (filtros.cursosSupervisados) {
    const propias = eq(agrupamientoSesiones.createdBy, filtros.usuarioId);
    conditions.push(filtros.cursosSupervisados.length
      ? or(propias, inArray(agrupamientoSesiones.cursoMoodleId, filtros.cursosSupervisados))!
      : propias);
  }

  const sesiones = await db
    .select(camposSesion)
    .from(agrupamientoSesiones)
    .where(conditions.length ? or(and(...conditions), filtros.divisiones.length ? and(eq(agrupamientoSesiones.tipo,'bancos'),
      inArray(agrupamientoSesiones.divisionId,filtros.divisiones)) : undefined) : undefined)
    .orderBy(desc(agrupamientoSesiones.fecha), desc(agrupamientoSesiones.createdAt));

  // Conteo de votos en UNA consulta (antes era una por sesión).
  if (!sesiones.length) return [];
  const conteos = await db
    .select({ sesionId: agrupamientoVotos.sesionId, n: sql<number>`count(*)` })
    .from(agrupamientoVotos)
    .where(inArray(agrupamientoVotos.sesionId, sesiones.map((s) => s.id)))
    .groupBy(agrupamientoVotos.sesionId);
  const porSesion = new Map(conteos.map((c) => [c.sesionId, Number(c.n)]));

  return sesiones.map((s) => ({ ...s, cantidadVotos: porSesion.get(s.id) ?? 0 }));
}

export async function contarSesionesDelCurso(cursoMoodleId: number): Promise<number> {
  const [r] = await db
    .select({ n: sql<number>`count(*)` })
    .from(agrupamientoSesiones)
    .where(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId));
  return Number(r?.n ?? 0);
}

export async function listarSesionesDelCurso(cursoMoodleId: number) {
  return db
    .select(camposSesion)
    .from(agrupamientoSesiones)
    .where(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId))
    .orderBy(agrupamientoSesiones.fecha, agrupamientoSesiones.createdAt);
}

export async function obtenerSesion(id: number) {
  const [row] = await db
    .select(camposSesion)
    .from(agrupamientoSesiones)
    .where(eq(agrupamientoSesiones.id, id))
    .limit(1);
  return row ?? null;
}

export async function obtenerSesionPorToken(token: string) {
  const [row] = await db
    .select(camposSesion)
    .from(agrupamientoSesiones)
    .where(eq(agrupamientoSesiones.votoToken, token))
    .limit(1);
  return row ?? null;
}

export function modoDe(sesion: { modoVoto?: string | null }): ModoVoto {
  return sesion.modoVoto === 'nominacion' ? 'nominacion' : 'calificacion';
}

export async function cambiarPases(id:number, habilitar:boolean) {
  const [r] = await db.update(agrupamientoSesiones)
    .set({votoToken:habilitar?randomUUID():null,semilla:sql`coalesce(semilla, ${randomBytes(32).toString('hex')})`,updatedAt:new Date()})
    .where(and(eq(agrupamientoSesiones.id,id),eq(agrupamientoSesiones.estado,'abierta')));
  return r.affectedRows===1;
}

/** Devuelve el id del votante de cada voto ya emitido en la sesión. */
export async function idsQueVotaron(sesionId: number): Promise<Set<number>> {
  const rows = await db
    .select({ votanteMoodleId: agrupamientoVotos.votanteMoodleId })
    .from(agrupamientoVotos)
    .where(eq(agrupamientoVotos.sesionId, sesionId));
  return new Set(rows.map((r) => r.votanteMoodleId));
}

// ─── Grupos guardados ─────────────────────────────────────────────────────────

export async function listarGrupos(sesion: AgrupamientoSesion, padron: AlumnoRef[]) {
  const g = agrupamientoGrupos;
  const rows = await db
    .select({ id: g.id, nombre: g.nombre, modo: g.modo, gruposJson: g.gruposJson,
      evaluacion: g.evaluacion, evaluacionNota: g.evaluacionNota })
    .from(g).innerJoin(agrupamientoSesiones, eq(g.sesionId, agrupamientoSesiones.id))
    .where(esLegado(sesion)).orderBy(desc(g.createdAt));
  return rows.flatMap(({ gruposJson, ...r }) => {
    const grupos = gruposLegado(gruposJson, padron);
    return grupos ? [{ ...r, grupos }] : [];
  });
}

/**
 * Agrupaciones guardadas de un curso (para mostrarlas en la pizarra). Solo
 * integrantes y roles: nada del análisis. Respeta quién puede ver qué sesión.
 */
export async function agrupacionesDelCurso(
  cursoMoodleId: number,
  acceso: { usuarioId: number; verTodas: boolean }
) {
  const hoy=hoyDeClase();
  const conds = [eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId),
    or(eq(agrupamientoSesiones.tipo,'legado'),and(eq(agrupamientoSesiones.tipo,'trabajo'),
      eq(agrupamientoSesiones.finalizado,false),sql`${agrupamientoSesiones.fecha} <= ${hoy} and ${agrupamientoSesiones.hasta} >= ${hoy}`))!];
  if (!acceso.verTodas) conds.push(eq(agrupamientoSesiones.createdBy, acceso.usuarioId));
  const rows = await db
    .select({ g: agrupamientoGrupos, sesion: agrupamientoSesiones.titulo })
    .from(agrupamientoGrupos)
    .innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id))
    .where(and(...conds))
    .orderBy(desc(agrupamientoGrupos.createdAt))
    .limit(30);
  return rows
    .filter((r) => r.g.modo !== 'ubicacion')
    .map((r) => {
      let grupos: { id: number; nombre: string; rol: string | null }[][] = [];
      try {
        const parsed = JSON.parse(r.g.gruposJson);
        if (Array.isArray(parsed))
          grupos = parsed.filter(Array.isArray).map((g: { id?: unknown; nombre?: unknown; rol?: unknown }[]) =>
            g.map((m) => ({
              id: Number(m?.id),
              nombre: String(m?.nombre ?? ''),
              rol: typeof m?.rol === 'string' && ROL_POR_ID.has(m.rol) ? ROL_POR_ID.get(m.rol)!.nombre : null
            }))
          );
      } catch {
        // fila corrupta: se muestra vacía
      }
      return { id: r.g.id, nombre: r.g.nombre, modo: r.g.modo, sesion: r.sesion, createdAt: r.g.createdAt, grupos };
    });
}

function esLegado(sesion: AgrupamientoSesion) {
  const s = agrupamientoSesiones;
  return and(eq(s.id, sesion.id), eq(s.tipo, 'legado'), eq(s.createdBy, sesion.createdBy),
    eq(s.cursoMoodleId, sesion.cursoMoodleId), sql`${s.grupoId} IS NULL`);
}

type TxLegado = Parameters<Parameters<typeof db.transaction>[0]>[0];

// El cierre que migra una sesión a bancos toma primero el mismo bloqueo.
// Si cambió de curso o de tipo entre la autorización y el envío, no escribir.
async function editarLegado(sesion: AgrupamientoSesion, cambio: (tx: TxLegado) => Promise<boolean>) {
  return db.transaction(async tx => {
    const [fila] = await tx.select({ id: agrupamientoSesiones.id }).from(agrupamientoSesiones)
      .where(esLegado(sesion)).for('update');
    return fila ? cambio(tx) : false;
  });
}

export async function guardarGrupos(
  sesion: AgrupamientoSesion,
  nombre: string,
  modo: string,
  grupos: (AlumnoRef & { rol?: string })[][],
  meta: Record<string, unknown> | null = null
) {
  return editarLegado(sesion, async tx => {
    await tx.insert(agrupamientoGrupos).values({
      sesionId: sesion.id, nombre, modo,
      gruposJson: JSON.stringify(grupos), metaJson: meta ? JSON.stringify(meta) : null
    });
    return true;
  });
}

/**
 * Roles recientes de cada alumno en las agrupaciones guardadas del curso
 * (el más reciente primero, hasta 3), para rotarlos.
 */
export async function rolesPreviosDelCurso(cursoMoodleId: number): Promise<Map<number, RolId[]>> {
  const rows = await db
    .select({ gruposJson: agrupamientoGrupos.gruposJson })
    .from(agrupamientoGrupos)
    .innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id))
    .where(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId))
    .orderBy(desc(agrupamientoGrupos.createdAt))
    .limit(20);
  const previos = new Map<number, RolId[]>();
  for (const r of rows) {
    let grupos: unknown;
    try {
      grupos = JSON.parse(r.gruposJson);
    } catch {
      continue;
    }
    if (!Array.isArray(grupos) || !grupos.every(g=>Array.isArray(g)&&g.every(m=>m?.id))) continue;
    for (const g of grupos) {
      if (!Array.isArray(g)) continue;
      for (const m of g as { id?: unknown; rol?: unknown }[]) {
        const id = Number(m?.id);
        if (!Number.isInteger(id) || typeof m?.rol !== 'string' || !ROL_POR_ID.has(m.rol)) continue;
        const lista = previos.get(id) ?? [];
        if (lista.length < 3) previos.set(id, [...lista, m.rol as RolId]);
      }
    }
  }
  return previos;
}

export type EvaluacionAgrupacion = 'funciono' | 'regular' | 'no_funciono';
export const EVALUACIONES: EvaluacionAgrupacion[] = ['funciono', 'regular', 'no_funciono'];

function editarGrupoGuardado(sesion: AgrupamientoSesion, padron: AlumnoRef[], id: number,
  cambio: (tx: TxLegado, filtro: ReturnType<typeof and>) => Promise<void>) {
  return editarLegado(sesion, async tx => {
    const g = agrupamientoGrupos;
    const filtro = and(eq(g.id, id), eq(g.sesionId, sesion.id));
    const [fila] = await tx.select({ datos: g.gruposJson }).from(g).where(filtro).for('update');
    if (!fila || !gruposLegado(fila.datos, padron)) return false;
    await cambio(tx, filtro);
    return true;
  });
}

export async function evaluarGrupos(
  sesion: AgrupamientoSesion,
  padron: AlumnoRef[],
  id: number,
  evaluacion: EvaluacionAgrupacion | null,
  nota: string | null
) {
  return editarGrupoGuardado(sesion, padron, id, async (tx, filtro) => {
    await tx.update(agrupamientoGrupos)
      .set({ evaluacion, evaluacionNota: nota, evaluadoAt: evaluacion ? new Date() : null })
      .where(filtro);
  });
}

/** Cuántas agrupaciones funcionaron / regular / no, por modo, en esas sesiones. */
export async function evaluacionesPorModo(
  sesionIds: number[]
): Promise<{ modo: string; funciono: number; regular: number; no_funciono: number; sinEvaluar: number }[]> {
  if (sesionIds.length === 0) return [];
  const rows = await db
    .select({ modo: agrupamientoGrupos.modo, evaluacion: agrupamientoGrupos.evaluacion })
    .from(agrupamientoGrupos)
    .where(inArray(agrupamientoGrupos.sesionId, sesionIds));
  const porModo = new Map<string, { funciono: number; regular: number; no_funciono: number; sinEvaluar: number }>();
  for (const r of rows) {
    const c = porModo.get(r.modo) ?? { funciono: 0, regular: 0, no_funciono: 0, sinEvaluar: 0 };
    if (r.evaluacion === 'funciono' || r.evaluacion === 'regular' || r.evaluacion === 'no_funciono') c[r.evaluacion]++;
    else c.sinEvaluar++;
    porModo.set(r.modo, c);
  }
  return [...porModo.entries()].map(([modo, c]) => ({ modo, ...c }));
}

/** Borra una agrupación guardada SOLO si pertenece a la sesión indicada. */
export async function eliminarGrupos(sesion: AgrupamientoSesion, padron: AlumnoRef[], id: number) {
  return editarGrupoGuardado(sesion, padron, id, async (tx, filtro) => {
    await tx.delete(agrupamientoGrupos).where(filtro);
  });
}

// ─── Historial de agrupamientos de un alumno (para el legajo) ─────────────────

export interface HistorialAgrupamiento {
  sesionId: number;
  sesionTitulo: string;
  cursoNombre: string;
  fecha: string;
  modo: string;
  nombreAgrupacion: string;
  companeros: AlumnoRef[];
  /** Rol que tuvo en esa agrupación (si se asignaron roles). */
  rol: string | null;
  notaPedagogica:
    | { tipo: 'acompanar'; observaciones: string[]; sugerencias: string[] }
    | { tipo: 'referente'; cualidades: string[] }
    | { tipo: null };
}

/**
 * Devuelve, para un alumno, el historial de agrupaciones guardadas en las que
 * participó: con qué compañeros quedó y la lectura pedagógica del sociograma
 * de esa sesión (si estaba bien valorado o si conviene acompañarlo).
 */
export async function obtenerHistorialAgrupamientosDeAlumno(
  alumnoMoodleId: number,
  cursosPermitidos?: number[] | null,
  incluirAnalisis = false
): Promise<HistorialAgrupamiento[]> {
  if (cursosPermitidos?.length === 0) return [];
  const rows = await db
    .select({ grupo: agrupamientoGrupos, sesion: agrupamientoSesiones })
    .from(agrupamientoGrupos)
    .innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id))
    .where(cursosPermitidos ? inArray(agrupamientoSesiones.cursoMoodleId, cursosPermitidos) : undefined)
    .orderBy(desc(agrupamientoGrupos.createdAt));

  const entradas: HistorialAgrupamiento[] = [];
  const analisisCache = new Map<number, ReturnType<typeof analizarRelacionesSociales>>();

  for (const row of rows) {
    let grupos: AlumnoRef[][];
    try {
      grupos = JSON.parse(row.grupo.gruposJson);
    } catch {
      continue;
    }
    if (!Array.isArray(grupos)) continue;

    const miGrupo = grupos.find((g) => g.some((m) => Number(m.id) === alumnoMoodleId));
    if (!miGrupo) continue;
    const companeros = miGrupo
      .filter((m) => Number(m.id) !== alumnoMoodleId)
      .map((m) => ({ id: Number(m.id), nombre: String(m.nombre ?? '') }));

    // Lectura pedagógica del sociograma de esa sesión (el padrón es la propia
    // agrupación guardada, que incluye a todo el curso de ese momento).
    if (incluirAnalisis && row.sesion.criterio==='afinidad' && !analisisCache.has(row.sesion.id)) {
      const votos = await listarVotos(row.sesion.id);
      const padron = grupos
        .flat()
        .map((m) => ({ id: Number(m.id), nombre: String(m.nombre ?? '') }))
        .filter((m) => Number.isInteger(m.id) && m.id > 0);
      const grafo = construirGrafo(votos, padron, modoDe(row.sesion));
      analisisCache.set(row.sesion.id, analizarRelacionesSociales(grafo));
    }
    const analisis = analisisCache.get(row.sesion.id);
    let notaPedagogica: HistorialAgrupamiento['notaPedagogica'] = { tipo: null };
    if (analisis) {
      const acomp = analisis.paraAcompanar.find((a) => a.id === alumnoMoodleId);
      const refe = analisis.referentes.find((r) => r.id === alumnoMoodleId);
      if (acomp) {
        notaPedagogica = {
          tipo: 'acompanar',
          observaciones: acomp.observaciones,
          sugerencias: acomp.sugerencias
        };
      } else if (refe) {
        notaPedagogica = { tipo: 'referente', cualidades: refe.cualidades };
      }
    }

    entradas.push({
      sesionId: row.sesion.id,
      sesionTitulo: row.sesion.titulo,
      cursoNombre: row.sesion.cursoNombre,
      fecha: row.sesion.fecha,
      modo: row.grupo.modo,
      nombreAgrupacion: row.grupo.nombre,
      companeros,
      rol: (() => {
        const r = (miGrupo.find((m) => Number(m.id) === alumnoMoodleId) as { rol?: unknown } | undefined)?.rol;
        return typeof r === 'string' ? ROL_POR_ID.get(r)?.nombre ?? null : null;
      })(),
      notaPedagogica
    });
  }
  return entradas;
}
