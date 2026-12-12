import { redirect, fail } from '@sveltejs/kit';
import { crearSalida, cursosDeSalidas, datosSalida } from '$lib/server/services/salidas.js';
import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { identificador } from '$lib/salidas.js';
import { hoyCordoba } from '../../../preceptor/fecha.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  if (!locals.usuario) redirect(303, '/auth');
  setHeaders({ 'cache-control': 'private, no-store' });
  return { cursos: await cursosDeSalidas(locals.usuario.usuarioId), hoy: hoyCordoba() };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuario = locals.usuario.usuarioId;
    await exigirGestion(usuario);
    const fd = await request.formData();
    const curso = identificador(fd.get('cursoMoodleId'));
    const campos = datosSalida.safeParse(Object.fromEntries(fd));
    if (!campos.success || !curso) return fail(400, { error: 'Revisá los campos, el curso y la fecha de la salida.' });
    const id = await crearSalida(usuario, curso, campos.data);
    redirect(303, '/institucional/salidas/' + id);
  }
};
