import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect } from '@sveltejs/kit';
import { listarEfemerides } from '$lib/server/services/efemerides.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);
  const page   = parseInt(url.searchParams.get('page') ?? '1', 10);
  const estado = url.searchParams.get('estado') ?? undefined;
  const lista  = await listarEfemerides({ page, estado });
  return { lista, page, estado: estado ?? '' };
};
