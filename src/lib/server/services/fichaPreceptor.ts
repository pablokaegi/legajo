import { error, redirect } from '@sveltejs/kit';
import { alcancePreceptoria, puedeGestionarPreceptoriaCurso } from './authz.js';
import { listarAlumnosDeCurso, listarCursos, verificarAlumnosDelCurso } from './cursos.js';
import { exigirGestion } from './gestionEscolar.js';

export function idValido(s: unknown) {
  if (typeof s !== 'string' || !/^[1-9]\d{0,15}$/.test(s) || !Number.isSafeInteger(Number(s)))
    error(400, 'Identificador inválido.');
  return Number(s);
}

export async function fichaPreceptor(uid: number | undefined, url: URL) {
  if (!uid) redirect(303, '/auth');
  await exigirGestion(uid);
  const alcance = await alcancePreceptoria(uid);
  const todos = await listarCursos().catch(() => error(503, 'No se pudieron consultar los cursos de Moodle.'));
  const cursos = todos.filter(c => !alcance || alcance.includes(c.id))
    .map(c => ({ id: c.id, nombre: c.displayname || c.fullname }));
  const parametro = url.searchParams.get('curso');
  const alumnoId = url.searchParams.get('alumno');
  if (alumnoId && !parametro) error(400, 'Indicá el curso del estudiante.');
  const cursoId = parametro === null ? cursos[0]?.id : idValido(parametro);
  const curso = cursos.find(c => c.id === cursoId);
  if (parametro !== null && !curso) error(403, 'Curso no disponible para tu cuenta.');
  const matricula = curso ? await listarAlumnosDeCurso(curso.id)
    .catch(() => error(503, 'No fue posible verificar la matrícula en Moodle.')) : [];
  const alumnos = matricula.map(a => ({ id: a.id, nombre: a.fullname }));
  const id = alumnoId === null ? null : idValido(alumnoId);
  const alumno = alumnos.find(a => a.id === id);
  if (alumnoId !== null && !alumno) error(403, 'El estudiante no figura en la matrícula activa del curso.');
  return { cursos, curso, alumnos, alumno };
}

export async function comprobarAsiento(uid: number, cursoId: number, alumnoId: number) {
  await exigirGestion(uid);
  if (!(await puedeGestionarPreceptoriaCurso(uid, cursoId))) error(403, 'Curso no autorizado.');
  const padron = await verificarAlumnosDelCurso(cursoId, [alumnoId])
    .catch(() => error(503, 'No se pudo verificar la matrícula activa en Moodle.'));
  if (!padron) error(403, 'No hay matrícula vigente en el curso.');
}
