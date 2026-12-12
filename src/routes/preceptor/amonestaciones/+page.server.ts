import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect } from '@sveltejs/kit';
import { listarAmonestaciones } from '$lib/server/services/amonestaciones.js';
import { alcancePreceptoria } from '$lib/server/services/authz.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);

  const page     = parseInt(url.searchParams.get('page')     ?? '1', 10);
  const gravedad = url.searchParams.get('gravedad') ?? undefined;
  const curso    = url.searchParams.get('curso')    ?? undefined;
  const alumno   = url.searchParams.get('alumno')   ?? undefined;

  const lista = await listarAmonestaciones({
    page,
    cursosPermitidos: await alcancePreceptoria(locals.usuario.usuarioId),
    gravedad,
    cursoQ:  curso  ? curso.trim()  : undefined,
    alumnoQ: alumno ? alumno.trim() : undefined
  });

  return {
    lista,
    page,
    gravedad: gravedad ?? null,
    cursoQ:   curso    ?? '',
    alumnoQ:  alumno   ?? ''
  };
};
