import { exigirGestion, preseleccionGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect, fail } from '@sveltejs/kit';
import { verificarAlumnosDelCurso } from '$lib/server/services/cursos.js';
import { puedeGestionarPreceptoriaCurso } from '$lib/server/services/authz.js';
import { crearFalta, NuevaFaltaSchema } from '$lib/server/services/faltas.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  return preseleccionGestion(locals.usuario.usuarioId, url);
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) throw redirect(303, '/auth');

    await exigirGestion(locals.usuario.usuarioId);
    const form = await request.formData();
    const alumnosRaw = form.get('alumnos')?.toString() ?? '[]';

    let alumnos: { alumnoMoodleId: number; alumnoNombre: string }[] = [];
    try {
      alumnos = JSON.parse(alumnosRaw);
    } catch {
      return fail(400, { error: 'Datos de alumnos inválidos' });
    }

    const input = {
      fecha: form.get('fecha')?.toString() ?? '',
      tipo: form.get('tipo')?.toString() ?? '',
      descripcion: form.get('descripcion')?.toString() || undefined,
      cursoMoodleId: Number(form.get('cursoMoodleId')),
      cursoNombre: form.get('cursoNombre')?.toString() ?? '',
      visibilidad: form.get('visibilidad')?.toString() || 'publica',
      alumnos
    };

    const parsed = NuevaFaltaSchema.safeParse(input);
    if (!parsed.success) {
      return fail(422, { error: 'Datos inválidos', details: parsed.error.flatten() });
    }
    if (!(await puedeGestionarPreceptoriaCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId))) {
      return fail(403, { error: 'No tenés permisos de preceptoría para este curso.' });
    }
    let padron;
    try {
      padron = await verificarAlumnosDelCurso(parsed.data.cursoMoodleId, parsed.data.alumnos.map((a) => a.alumnoMoodleId));
    } catch {
      return fail(503, { error: 'No se pudo verificar la matrícula en Moodle.' });
    }
    if (!padron) return fail(400, { error: 'Algún alumno no pertenece al curso.' });

    try {
      const notas = new Map(parsed.data.alumnos.map((a) => [a.alumnoMoodleId, a.nota]));
      const id = await crearFalta(locals.usuario.usuarioId, {
        ...parsed.data,
        cursoNombre: padron.cursoNombre,
        alumnos: padron.alumnos.map((a) => ({ ...a, nota: notas.get(a.alumnoMoodleId) }))
      });
      await registrarAccion({
        usuarioId: locals.usuario.usuarioId,
        accion: 'crear_falta',
        tablaDestino: 'faltas',
        idDestino: id,
        ip: ipDe(request)
      });
    } catch {
      return fail(500, { error: 'No se pudo guardar. Revisá el listado antes de reintentar.' });
    }

    throw redirect(303, '/preceptor/faltas');
  }
};
