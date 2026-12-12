import { json } from '@sveltejs/kit';
import { moodle } from '$lib/server/moodle/client.js';
import { env } from '$env/dynamic/private';
import { listarAlumnosDeCurso } from '$lib/server/services/cursos.js';
import { toMoodleErrorMessage } from '$lib/server/moodle/errors.js';
import type { RequestHandler } from './$types';

const requeridas = [
  'core_webservice_get_site_info', 'core_course_get_courses', 'core_course_get_categories',
  'core_enrol_get_enrolled_users', 'gradereport_user_get_grade_items', 'core_user_get_users'
];

// Una función registrada puede devolver solo el total si el rol no ve la Tarea.
// Consultamos un informe sin exponer la identidad ni las calificaciones en el diagnóstico.
async function comprobarLectura() {
  if (env.LEGAJO_DEMO_ALOJADA !== '1' || env.MOODLE_AULA_HABILITADO !== '1') return null;
  const curso = Number(env.MOODLE_AULA_CURSO_ID);
  const tarea = Number(env.MOODLE_AULA_TAREA_ID);
  if (![curso, tarea].every(id => Number.isSafeInteger(id) && id > 0)) {
    return { activos: null, oral: false, mensaje: 'Revisá el curso y la tarea configurados para la demo.' };
  }
  const alumnos = await listarAlumnosDeCurso(curso).catch(() => null);
  const activos = alumnos?.length ?? null;
  if (!alumnos?.length) {
    return { activos, oral: false, mensaje: alumnos
      ? 'Sin estudiantes activos para comprobar el informe.'
      : 'No se pudo consultar la matrícula. Revisá el acceso al curso.' };
  }
  const informe = await moodle.getGradeItems(curso, alumnos[0].id).catch(() => null);
  const oral = informe?.gradeitems.some(item => item.itemtype === 'mod' &&
    item.itemmodule === 'assign' && item.iteminstance === tarea && item.itemnumber === 0) ?? false;
  return { activos, oral, mensaje: oral
    ? 'El oral está visible en el informe de un estudiante activo, incluso si todavía no tiene nota.'
    : informe
      ? 'Falta el oral en el informe. Revisá el ID de la tarea y el permiso mod/assign:view del rol de lectura.'
      : 'No se pudo leer el informe de notas. Revisá el servicio y los permisos de calificaciones.' };
}

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.usuario) {
    return json({ error: 'No autorizado' }, { status: 401 });
  }
  if (!locals.usuario.roles.includes('admin')) {
    return json({ error: 'Acceso restringido a administradores' }, { status: 403 });
  }

  try {
    const info = await moodle.getSiteInfo(true);
    const funciones = info.functions.map(f => f.name).sort();

    return json({
      ok: true,
      sitename: info.sitename,
      siteurl: info.siteurl,
      moodleVersion: info.release,
      connectedAs: {
        userid: info.userid,
        username: info.username,
        fullname: `${info.firstname} ${info.lastname}`
      },
      funcionesHabilitadas: funciones,
      legajoFunctions: Object.fromEntries(requeridas.map(f => [f, funciones.includes(f)])),
      lectura: await comprobarLectura()
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (err) {
    return json(
      { ok: false, error: toMoodleErrorMessage(err) },
      { status: 503 }
    );
  }
};
