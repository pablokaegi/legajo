import { redirect } from '@sveltejs/kit';
import { obtenerHistorialFiltrado } from '$lib/server/services/observaciones.js';
import type { PageServerLoad } from './$types';

const PAGE_SIZE = 20;

export const load: PageServerLoad = async ({ url, locals, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');

  const alumno = url.searchParams.get('alumno')?.trim() || undefined;
  const curso = url.searchParams.get('curso')?.trim() || undefined;
  const solicitada = Number(url.searchParams.get('page'));
  const page = Number.isSafeInteger(solicitada * PAGE_SIZE) && Number.isInteger(solicitada) && solicitada > 0 ? solicitada : 1;
  const guardado = Number(url.searchParams.get('guardado')) > 0;

  const { observaciones, total } = await obtenerHistorialFiltrado({
    usuarioId: locals.usuario.usuarioId,
    alumno,
    curso,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE
  });

  return {
    observaciones,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    filtros: { alumno: alumno ?? '', curso: curso ?? '' },
    guardado
  };
};
