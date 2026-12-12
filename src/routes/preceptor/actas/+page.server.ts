import { exigirGestion, paginaEscolar } from '$lib/server/services/gestionEscolar.js';
import { redirect } from '@sveltejs/kit';
import { listarActasConAlumnos } from '$lib/server/services/actas.js';
import { esDirectivoOAdmin, alcancePreceptoria } from '$lib/server/services/authz.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);
  const page = paginaEscolar(url);
  const estado = url.searchParams.get('estado') ?? undefined;
  const verTodas = await esDirectivoOAdmin(locals.usuario.usuarioId);
  const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
  const { lista, hayMas } = await listarActasConAlumnos({ page, estado, usuarioId: locals.usuario.usuarioId, verTodas, cursosPermitidos });
  return { lista, page, hayMas, estado: estado ?? null };
};
