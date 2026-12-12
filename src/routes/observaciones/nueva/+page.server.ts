import { fail, redirect } from '@sveltejs/kit';
import { listarCursos, listarAlumnosDeCurso, verificarAlumnosDelCurso } from '$lib/server/services/cursos.js';
import {
  crearObservacionesBulk,
  ObservacionBaseSchema
} from '$lib/server/services/observaciones.js';
import { cursosVisiblesPara, puedeCrearObservacion, puedeEvaluarConRoles, puedeEvaluarCurso, puedeVerCurso, rolesDe } from '$lib/server/services/authz.js';
import { leerIndicadores, tieneIndicadores } from '$lib/informes/puntual.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');

  if (!(await puedeCrearObservacion(locals.usuario.usuarioId))) {
    throw redirect(303, '/observaciones/historial');
  }

  const cursos = await cursosVisiblesPara(locals.usuario.usuarioId, await listarCursos().catch(() => []));
  const curso = cursos.find((c) => c.id === Number(url.searchParams.get('cursoId')));
  const alumnoId = Number(url.searchParams.get('alumnoId'));
  const alumnoIds = new Set((url.searchParams.get('alumnos') ?? '').split(',').map(Number));
  const estudiantes = curso && (alumnoId > 0 || url.searchParams.has('alumnos'))
    ? await listarAlumnosDeCurso(curso.id).catch(() => [])
    : [];
  const alumno = estudiantes.find((a) => a.id === alumnoId);
  const encontrados = estudiantes.filter((a) => alumnoIds.has(a.id));
  const roles = await rolesDe(locals.usuario.usuarioId);

  return {
    cursos,
    evaluables: cursos.filter(c => puedeEvaluarConRoles(roles, c.id)).map(c => c.id),
    preselect: {
      cursoId: curso?.id ?? null,
      alumnoId: alumno?.id ?? null,
      alumnoNombre: alumno?.fullname ?? null,
      cursoNombre: (curso?.displayname || curso?.fullname) ?? null,
      alumnos: encontrados.length ? encontrados.map((a) => ({ id: a.id, fullname: a.fullname })) : null
    }
  };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) {
      return fail(401, { error: 'No autorizado' });
    }

    if (!(await puedeCrearObservacion(locals.usuario.usuarioId))) {
      return fail(403, { error: 'Sin permiso para registrar observaciones.' });
    }
    const formData = await request.formData();

    // Parsear alumnos (bulk: JSON array)
    let alumnoIds: number[];
    try {
      const raw = String(formData.get('alumnos') ?? '[]');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return fail(400, { error: 'Debe seleccionar al menos un alumno' });
      }
      alumnoIds = parsed.map(a => a?.alumnoMoodleId);
      if (alumnoIds.some(id => !Number.isSafeInteger(id) || id <= 0) || new Set(alumnoIds).size !== alumnoIds.length) {
        return fail(400, { error: 'La selección contiene alumnos inválidos o repetidos.' });
      }
    } catch {
      return fail(400, { error: 'Datos de alumnos inválidos' });
    }

    const indicadores = leerIndicadores(formData);
    if (!indicadores.success || formData.has('claseId')) {
      return fail(400, { error: 'Revisá los indicadores de la observación puntual.' });
    }

    const base = {
      cursoMoodleId: Number(formData.get('cursoMoodleId')),
      cursoNombre: String(formData.get('cursoNombre') ?? ''),
      ...indicadores.data,
      observacionTexto: String(formData.get('observacionTexto') ?? '').trim() || null,
      fecha: String(formData.get('fecha') ?? '')
    };

    const parsed = ObservacionBaseSchema.safeParse(base);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      return fail(400, {
        error: Object.values(errors).flat()[0] ?? 'Datos invalidos'
      });
    }

    if (!(await puedeVerCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId))) {
      return fail(403, { error: 'No tenés permiso para registrar observaciones en este curso.' });
    }
    const evalua = tieneIndicadores(parsed.data);
    if (evalua && !(await puedeEvaluarCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId))) {
      return fail(403, { error: 'Solo puede evaluar el docente de la materia o un administrador.' });
    }
    if (!evalua && !parsed.data.observacionTexto) {
      return fail(400, { error: 'Escribí una nota interna o activá algún indicador.' });
    }
    let padron;
    try {
      padron = await verificarAlumnosDelCurso(parsed.data.cursoMoodleId, alumnoIds);
    } catch {
      return fail(503, { error: 'No se pudo verificar la matrícula en Moodle.' });
    }
    if (!padron) return fail(400, { error: 'Algún alumno no pertenece al curso.' });
    const cantidad = await crearObservacionesBulk(
      locals.usuario.usuarioId,
      padron.alumnos,
      { ...parsed.data, cursoNombre: padron.cursoNombre }
    );

    redirect(303, `/observaciones/historial?guardado=${cantidad}`);
  }
};
