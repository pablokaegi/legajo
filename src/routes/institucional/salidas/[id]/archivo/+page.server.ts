import { redirect } from '@sveltejs/kit';
import { registroSalida } from '$lib/server/services/salidas.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, setHeaders }) => {
  if (!locals.usuario) redirect(303, '/auth');
  setHeaders({ 'cache-control': 'private, no-store' });
  const { salida, autorizaciones, fueraDePadron } = await registroSalida(locals.usuario.usuarioId, params.id);
  const { id, titulo, cursoNombre, responsableNombre, destino, fecha } = salida;
  return {
    salida: { id, titulo, cursoNombre, responsableNombre, destino, fecha },
    recibidas: autorizaciones.filter(a => a.recibido), pendientes: autorizaciones.filter(a => !a.recibido),
    fueraDePadron
  };
};
