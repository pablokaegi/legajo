import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { moodle } from '$lib/server/moodle/client.js';
import { listarCursos } from '$lib/server/services/cursos.js';
import { cursosVisiblesPara, puedeEvaluarCurso, puedeGestionarFichaApoyo, puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { aulaPilotoHabilitada } from '$lib/server/services/aulaPiloto.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.usuario) throw redirect(303, '/auth');

  const usuarioId = locals.usuario.usuarioId;
  const cursoAula = Number(env.MOODLE_AULA_CURSO_ID);
  const piloto = aulaPilotoHabilitada();
  const [moodleResult, cursosResult, aulaResult, fichasResult, gabineteResult] = await Promise.allSettled([
    moodle.getSiteInfo(),
    listarCursos(piloto).then((cursos) => cursosVisiblesPara(usuarioId, cursos)),
    piloto ? puedeEvaluarCurso(usuarioId, cursoAula) : false,
    piloto ? puedeGestionarFichaApoyo(usuarioId, cursoAula) : false,
    piloto ? puedeVerEvidenciasDeGabinete(usuarioId, cursoAula) : false
  ]);

  const totalCursos = cursosResult.status === 'fulfilled' ? cursosResult.value.length : null;
  return {
    moodleDisponible: moodleResult.status === 'fulfilled' && totalCursos !== null,
    objetivosDisponibles: gabineteResult.status === 'fulfilled' && gabineteResult.value,
    totalCursos,
    aulaOralDisponible: aulaResult.status === 'fulfilled' && aulaResult.value,
    apoyosDisponibles: fichasResult.status === 'fulfilled' && fichasResult.value
  };
};
