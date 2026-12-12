import { error } from '@sveltejs/kit';
import { obtenerCaso, listarEquipoGabinete, alertaDelCurso } from '$lib/server/services/gabinete.js';
import { obtenerHistorialAgrupamientosDeAlumno } from '$lib/server/services/agrupamientos.js';
import { exigirGabinete, ambitoCasos, cursoGabinete, matriculasGabinete } from '$lib/server/gabinete/acceso.js';
import { ESTADOS_CASO, TIPOS_INTERVENCION } from '$lib/server/gabinete/guia.js';
import { parseCategorias } from '$lib/gabinete/categorias.js';
import { requiereCircuitoInstitucional } from '$lib/informes/proteccion.js';
import { paraFamilia } from '$lib/informes/familia.js';
import { registrarAccion } from '$lib/server/services/audit.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const usuarioId = await exigirGabinete(locals.usuario);
  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id <= 0) error(400, 'Caso inválido');
  const para = url.searchParams.get('para') ?? 'direccion';
  if (para !== 'familia' && para !== 'direccion') error(400, 'Destinatario inválido.');
  const ambito = await ambitoCasos(usuarioId);
  const caso = await obtenerCaso(id, ambito);
  if (!caso) error(404, 'Caso no encontrado');
  const c = caso.caso;

  // Incluso con permiso institucional se comprueba la matrícula actual.
  const curso = c.cursoMoodleId === null ? null : ambito === null
    ? await cursoGabinete(usuarioId, c.cursoMoodleId)
    : ambito.find(x => x.id === c.cursoMoodleId);
  const alumnoNombre = c.cursoMoodleId === null
    ? (await matriculasGabinete(usuarioId, c.alumnoMoodleId)).nombre
    : curso?.alumnos.find(a => a.id === c.alumnoMoodleId)?.nombre;
  if (!alumnoNombre) error(403, 'No se pudo confirmar la matrícula del estudiante en este curso.');

  await registrarAccion({
    usuarioId, accion: 'gabinete.informe.caso', tablaDestino: 'gabinete_casos', idDestino: id, payload: { para }
  });

  const identificacion = { id: c.id, alumnoNombre, cursoNombre: curso?.nombre ?? null };
  if (para === 'familia') {
    // Lista positiva en el servidor, antes de serializar el resultado para Svelte.
    const proteccion = requiereCircuitoInstitucional(c.categoriasJson);
    return {
      para: 'familia' as const,
      caso: identificacion,
      proteccion,
      intervenciones: paraFamilia(caso.intervenciones.map(r => r.i), proteccion)
    };
  }

  const equipo = await listarEquipoGabinete(c.cursoMoodleId);
  const responsable = equipo.find(p => p.id === c.responsableId)?.nombre ?? null;
  let indicadores = null;
  let vinculos: Awaited<ReturnType<typeof obtenerHistorialAgrupamientosDeAlumno>> = [];
  if (curso) {
    const r = await alertaDelCurso(curso.id, [{ id: c.alumnoMoodleId, nombre: alumnoNombre }], {
      conNotas: true
    }).catch(() => null);
    indicadores = r?.filas[0] ?? null;
    vinculos = (await obtenerHistorialAgrupamientosDeAlumno(c.alumnoMoodleId, [curso.id], true).catch(() => [])).slice(0, 4);
  }

  return {
    para: 'direccion' as const,
    caso: {
      ...identificacion,
      estado: c.estado,
      nivel: c.nivel,
      motivo: c.motivo,
      fortalezas: c.fortalezas,
      proximaRevision: c.proximaRevision,
      createdAt: c.createdAt,
      derivadoPor: caso.derivadoPorNombre
    },
    categorias: parseCategorias(c.categoriasJson),
    responsable,
    indicadores,
    vinculos,
    intervenciones: caso.intervenciones.map(r => ({ ...r.i, autor: r.autor })),
    estados: ESTADOS_CASO,
    tipos: TIPOS_INTERVENCION,
    emisor: locals.usuario!.nombre
  };
};
