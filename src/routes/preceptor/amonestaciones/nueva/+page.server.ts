import { preseleccionGestion, verificarVinculados } from '$lib/server/services/gestionEscolar.js';
import { redirect, fail } from '@sveltejs/kit';
import { crearAmonestacion, NuevaAmonestacionSchema } from '$lib/server/services/amonestaciones.js';
import { verificarAlumnosDelCurso } from '$lib/server/services/cursos.js';
import { alcancePreceptoria, puedeGestionarAmonestaciones } from '$lib/server/services/authz.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  const { cursos, preselect } = await preseleccionGestion(locals.usuario.usuarioId, url);
  const alumno = preselect?.alumnos.length === 1 ? preselect.alumnos[0] : null;
  return {
    cursos,
    preselect: alumno && preselect ? {
      alumnoMoodleId: alumno.id, alumnoNombre: alumno.fullname,
      cursoMoodleId: preselect.cursoId, cursoNombre: preselect.cursoNombre
    } : null
  };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) throw redirect(303, '/auth');
    if (!(await puedeGestionarAmonestaciones(locals.usuario.usuarioId))) return fail(403, { error: 'Sin permiso.' });
    const form = await request.formData();

    const input = {
      alumnoMoodleId: Number(form.get('alumnoMoodleId')),
      alumnoNombre: form.get('alumnoNombre')?.toString() ?? '',
      fecha: form.get('fecha')?.toString() ?? '',
      gravedad: form.get('gravedad')?.toString() ?? '',
      motivo: form.get('motivo')?.toString() ?? '',
      accionesSugeridas: form.get('accionesSugeridas')?.toString() || undefined,
      cursoMoodleId: form.get('cursoMoodleId') ? Number(form.get('cursoMoodleId')) : undefined,
      cursoNombre: form.get('cursoNombre')?.toString() || undefined
    };

    const parsed = NuevaAmonestacionSchema.safeParse(input);
    if (!parsed.success) {
      return fail(422, { error: 'Datos inválidos', details: parsed.error.flatten() });
    }
    const { cursoMoodleId, alumnoMoodleId } = parsed.data;
    const cursos = await alcancePreceptoria(locals.usuario.usuarioId);
    if (cursos && (!cursoMoodleId || !cursos.includes(cursoMoodleId))) {
      return fail(403, { error: 'Elegí un curso asignado a tu rol de preceptoría.' });
    }
    if (cursoMoodleId) {
      let padron;
      try {
        padron = await verificarAlumnosDelCurso(cursoMoodleId, [alumnoMoodleId]);
      } catch {
        return fail(503, { error: 'No se pudo verificar la matrícula en Moodle.' });
      }
      if (!padron) return fail(400, { error: 'El alumno no pertenece al curso.' });
      parsed.data.cursoNombre = padron.cursoNombre;
      parsed.data.alumnoNombre = padron.alumnos[0].alumnoNombre;
    } else {
      const [verificado] = await verificarVinculados(locals.usuario.usuarioId, [alumnoMoodleId]);
      parsed.data.alumnoNombre = verificado.alumnoNombre;
      parsed.data.cursoNombre = undefined;
    }

    let id: number;
    try {
      id = await crearAmonestacion(locals.usuario.usuarioId, parsed.data);
      await registrarAccion({
        usuarioId: locals.usuario.usuarioId,
        accion: 'crear_amonestacion',
        tablaDestino: 'amonestaciones',
        idDestino: id,
        ip: ipDe(request)
      });
    } catch {
      return fail(500, { error: 'No se pudo guardar. Revisá el listado antes de reintentar.' });
    }

    redirect(303, '/preceptor/libro?curso=' + cursoMoodleId + '&alumno=' + alumnoMoodleId + '&asiento=' + id);
  }
};
