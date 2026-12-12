import { error, fail, redirect } from '@sveltejs/kit';
import {
  alertaDelCurso,
  casosAbiertosPorAlumno,
  casoAbiertoDe,
  crearCaso
} from '$lib/server/services/gabinete.js';
import { exigirGabinete, cursoGabinete } from '$lib/server/gabinete/acceso.js';
import { motivoDesdeAlerta, UMBRALES } from '$lib/server/gabinete/alerta.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import { categoriasDesdeAlerta } from '$lib/gabinete/categorias.js';
import type { PageServerLoad, Actions } from './$types';

function cursoId(param: string): number {
  const id = Number(param);
  if (!Number.isSafeInteger(id) || id <= 0) error(400, 'Curso inválido');
  return id;
}

export const load: PageServerLoad = async ({ locals, params, url }) => {
  const usuarioId = await exigirGabinete(locals.usuario);
  const id = cursoId(params.cursoId);
  const conNotas = url.searchParams.get('notas') === '1';
  const { alumnos: roster, nombre: cursoNombre } = await cursoGabinete(usuarioId, id);
  const { filas, hayVotacion } = await alertaDelCurso(id, roster, { conNotas });
  const casos = await casosAbiertosPorAlumno(roster.map((a) => a.id), id);
  return {
    cursoId: id,
    cursoNombre,
    conNotas,
    hayVotacion,
    umbrales: UMBRALES,
    filas: filas.map((f) => ({ ...f, casoId: casos.get(f.id) ?? null }))
  };
};

export const actions: Actions = {
  // Abre un caso con el motivo armado por el sistema de alerta (no se toma del form).
  abrirCaso: async ({ request, locals, params, url }) => {
    const usuarioId = await exigirGabinete(locals.usuario);
    const id = cursoId(params.cursoId);
    const fd = await request.formData();
    const alumnoId = Number(fd.get('alumnoId'));
    const { alumnos: roster, nombre: cursoNombre } = await cursoGabinete(usuarioId, id);
    if (!roster.some((a) => a.id === alumnoId)) return fail(400, { error: 'Alumno inválido.' });

    const existente = await casoAbiertoDe(alumnoId, id);
    if (existente) throw redirect(303, `/gabinete/casos/${existente.id}`);

    // Recalcular con las mismas fuentes que eligió el equipo, sin aceptar puntajes del navegador.
    const { filas } = await alertaDelCurso(id, roster, { conNotas: url.searchParams.get('notas') === '1' });
    const fila = filas.find((f) => f.id === alumnoId);
    if (!fila || fila.nivel < 2) return fail(409, { error: 'La señal cambió o faltan datos. Actualizá el curso y revisá el motivo antes de abrir un caso.' });
    const casoId = await crearCaso({
      alumnoMoodleId: alumnoId,
      alumnoNombre: fila.nombre,
      cursoMoodleId: id,
      cursoNombre,
      motivo: motivoDesdeAlerta(fila),
      categorias: categoriasDesdeAlerta(fila),
      nivel: fila.nivel,
      origen: 'alerta',
      estado: 'evaluacion',
      derivadoPor: usuarioId
    });
    await registrarAccion({
      usuarioId, accion: 'gabinete.caso.abrir', tablaDestino: 'gabinete_casos', idDestino: casoId, ip: ipDe(request)
    });
    throw redirect(303, `/gabinete/casos/${casoId}`);
  }
};
