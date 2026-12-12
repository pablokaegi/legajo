import { error, fail } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { obtenerSesionPorToken, idsQueVotaron, registrarVoto } from '$lib/server/services/agrupamientos.js';
import { listarAlumnosDeCurso, listarCursos } from '$lib/server/services/cursos.js';
import {
  datosKiosko, enviarVoto, padronActivo, verificarPase, votacionAbierta
} from '$lib/server/agrupamientos/muestra.js';
import type { PageServerLoad, Actions } from './$types';

const invalido = 'Necesitás un enlace individual vigente. Pedíselo a tu docente.';

// El token habilita la sesión, pero solo el pase firmado identifica al estudiante.
// Se vuelven a verificar el pase y la matrícula antes de procesar el formulario.
async function acceso(token: string, url: URL) {
  const pases = url.searchParams.getAll('pase');
  if (pases.length !== 1 || !/^[a-f0-9-]{36}$/i.test(token)) error(404, invalido);
  const sesion = await obtenerSesionPorToken(token);
  if (!sesion || sesion.votoToken !== token || !votacionAbierta(sesion)) error(404, invalido);
  const id = verificarPase(sesion, pases[0], env.SESSION_SECRET);
  if (!id) error(404, invalido);
  const [cursos, actuales] = await Promise.all([
    listarCursos(true), listarAlumnosDeCurso(sesion.cursoMoodleId)
  ]).catch(() => error(503, 'No se pudo verificar la matrícula. Intentá nuevamente.'));
  const alumnos = padronActivo(sesion, actuales);
  if (!cursos.some(c => c.id === sesion.cursoMoodleId) || !alumnos.some(a => a.id === id)) error(404, invalido);
  return { sesion, alumnos, id };
}

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' });
  const { sesion, alumnos, id } = await acceso(params.token, url);
  return datosKiosko(sesion, alumnos, await idsQueVotaron(sesion.id), id);
};

export const actions: Actions = {
  default: async ({ request, params, url }) => {
    const { sesion, alumnos, id } = await acceso(params.token, url);
    const resultado = await enviarVoto(sesion, alumnos, await request.formData(), registrarVoto, { id, token: params.token });
    if ('error' in resultado) return fail(resultado.estado, { error: resultado.error });
    return { ok: true };
  }
};
