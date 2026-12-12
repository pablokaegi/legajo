import { error, redirect } from '@sveltejs/kit';
import { listarSalidas } from '$lib/server/services/salidas.js';
import { identificador } from '$lib/salidas.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  if (!locals.usuario) redirect(303, '/auth');
  setHeaders({ 'cache-control': 'private, no-store' });
  const page = identificador(url.searchParams.get('page') ?? '1');
  const estado = url.searchParams.get('estado') || undefined;
  if (!page || (estado && !['borrador', 'aprobado', 'realizado', 'cancelado'].includes(estado))) error(400, 'Filtro inválido.');
  const rows = await listarSalidas(locals.usuario.usuarioId, page, estado);
  return { lista: rows.slice(0, 30), siguiente: rows.length > 30, page, estado: estado ?? '' };
};
