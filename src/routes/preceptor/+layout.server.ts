import { redirect, error } from '@sveltejs/kit';
import { alcancePreceptoria, esPreceptorODirectivo } from '$lib/server/services/authz.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
  if (!locals.usuario) throw redirect(303, `/auth?redirect=${encodeURIComponent(url.pathname)}`);

  if (!(await esPreceptorODirectivo(locals.usuario.usuarioId))) {
    error(403, 'Esta sección es solo para preceptores y directivos');
  }

  const cursos = await alcancePreceptoria(locals.usuario.usuarioId);
  return { puedeReincorporar: cursos === null || cursos.length > 0 };
};
