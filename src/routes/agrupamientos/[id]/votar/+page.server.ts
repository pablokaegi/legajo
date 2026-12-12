import { error, fail } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { idsQueVotaron, registrarVoto } from '$lib/server/services/agrupamientos.js';
import { listarAlumnosDeCurso, listarCursos } from '$lib/server/services/cursos.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import {
  datosKiosko, enviarVoto, nombresVisibles, padronActivo, paseIndividual, votacionAbierta
} from '$lib/server/agrupamientos/muestra.js';
import type { PageServerLoad, Actions } from './$types';

async function acceso(usuario: App.Locals['usuario'], parametro: string) {
  const { sesion } = await exigirSesion(usuario, parametro, 'gestionar');
  if (!votacionAbierta(sesion)) return { sesion, alumnos: [] };
  const [cursos, actuales] = await Promise.all([
    listarCursos(true), listarAlumnosDeCurso(sesion.cursoMoodleId)
  ]).catch(() => error(503, 'No se pudo verificar la matrícula. Intentá nuevamente.'));
  if (!cursos.some(c => c.id === sesion.cursoMoodleId)) error(404, 'Curso no disponible.');
  return { sesion, alumnos: padronActivo(sesion, actuales) };
}

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const { sesion, alumnos } = await acceso(locals.usuario, params.id);
  const abierta = votacionAbierta(sesion);
  const votaron = abierta ? await idsQueVotaron(sesion.id) : new Set<number>();
  const distribucion = abierta && !!sesion.votoToken && url.searchParams.get('enlaces') === '1';
  const enlaces = distribucion ? nombresVisibles(alumnos).filter(a => !votaron.has(a.id)).map(a => {
    const pase = paseIndividual(sesion, a.id, env.SESSION_SECRET);
    return { nombre: a.nombre, enlace: pase ? '/votar/' + sesion.votoToken + '?pase=' + pase : '' };
  }) : [];
  return { kiosko: datosKiosko(sesion, alumnos, votaron), sesionId: sesion.id,
    conToken: abierta && !!sesion.votoToken, distribucion, enlaces };
};

export const actions: Actions = {
  votar: async ({ request, locals, params }) => {
    const { sesion, alumnos } = await acceso(locals.usuario, params.id);
    if (!votacionAbierta(sesion)) return fail(409, { error: 'La votación ya no está disponible.' });
    const resultado = await enviarVoto(sesion, alumnos, await request.formData(), registrarVoto);
    if ('error' in resultado) return fail(resultado.estado, { error: resultado.error });
    return { ok: true };
  }
};
