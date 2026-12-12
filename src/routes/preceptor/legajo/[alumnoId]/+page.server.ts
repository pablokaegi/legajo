import { exigirGestion, verificarVinculados } from '$lib/server/services/gestionEscolar.js';
import { redirect, error } from '@sveltejs/kit';
import { obtenerLegajoAlumno } from '$lib/server/services/legajo.js';
import { obtenerHistorialAgrupamientosDeAlumno } from '$lib/server/services/agrupamientos.js';
import { alcancePreceptoria, esDirectivoOAdmin } from '$lib/server/services/authz.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);

  const alumnoMoodleId = Number(params.alumnoId);
  if (!Number.isSafeInteger(alumnoMoodleId) || alumnoMoodleId <= 0) error(400, 'ID inválido');

  const usuarioId = locals.usuario.usuarioId;
  const [verTodas, cursosPermitidos] = await Promise.all([esDirectivoOAdmin(usuarioId), alcancePreceptoria(usuarioId)]);
  const curso = url.searchParams.has('curso') ? Number(url.searchParams.get('curso')) : undefined;
  const [alumno] = await verificarVinculados(usuarioId, [alumnoMoodleId], curso);
  if (!curso && cursosPermitidos !== null) error(400, 'Seleccioná un curso desde Preceptoría.');
  const cursosFicha = curso ? [curso] : cursosPermitidos;
  const [legajo, agrupamientos] = await Promise.all([
    obtenerLegajoAlumno(alumnoMoodleId, { usuarioId, verTodas, cursosPermitidos: cursosFicha }),
    obtenerHistorialAgrupamientosDeAlumno(alumnoMoodleId, cursosFicha).catch(() => [])
  ]);
  return { legajo: { ...legajo, alumnoNombre: alumno.alumnoNombre }, agrupamientos, curso };
};
