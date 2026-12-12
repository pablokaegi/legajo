import { exigirGestion, paginaEscolar, registrosEnMatricula } from '$lib/server/services/gestionEscolar.js';
import { redirect } from '@sveltejs/kit';
import { listarAmonestaciones } from '$lib/server/services/amonestaciones.js';
import { alcancePreceptoria } from '$lib/server/services/authz.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);

  const page     = paginaEscolar(url);
  const gravedad = url.searchParams.get('gravedad') ?? undefined;
  const curso    = url.searchParams.get('curso')    ?? undefined;
  const alumno   = url.searchParams.get('alumno')   ?? undefined;

  const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
  const registros = await listarAmonestaciones({
    page,
    cursosPermitidos,
    gravedad,
    cursoQ:  curso  ? curso.trim()  : undefined,
    alumnoQ: alumno ? alumno.trim() : undefined
  });

  return {
    lista: await registrosEnMatricula(registros, cursosPermitidos),
    hayMas: registros.length === 20,
    page,
    gravedad: gravedad ?? null,
    cursoQ:   curso    ?? '',
    alumnoQ:  alumno   ?? ''
  };
};
