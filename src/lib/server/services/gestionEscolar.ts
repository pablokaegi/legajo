import { error } from '@sveltejs/kit';
import { alcancePreceptoria, esPreceptorODirectivo } from './authz.js';
import { listarCursos, listarAlumnosDeCurso } from './cursos.js';

// Las cargas de página pueden correr en paralelo con su layout y las acciones no lo ejecutan.
export async function exigirGestion(usuarioId: number) {
  if (!(await esPreceptorODirectivo(usuarioId))) {
    error(403, 'Esta sección es solo para preceptoría y dirección.');
  }
}

// Para actas con varios cursos y registros históricos sin curso en el enlace.
// Se conserva únicamente el nombre actual que devuelve la matrícula activa.
export async function verificarVinculados(usuarioId: number, ids: number[], cursoId?: number) {
  const pendientes = new Set(ids);
  if (!ids.length) return [];
  if (ids.length > 500 || ids.some(id => !Number.isSafeInteger(id) || id < 1)) error(400, 'Selección inválida.');
  const alcance = await alcancePreceptoria(usuarioId);
  const cursos = await listarCursos().catch(() => error(503, 'No se pudieron verificar los cursos en Moodle.'));
  const alumnos: { alumnoMoodleId: number; alumnoNombre: string }[] = [];
  for (const curso of cursos) {
    if ((cursoId !== undefined && curso.id !== cursoId) || (alcance && !alcance.includes(curso.id))) continue;
    const padron = await listarAlumnosDeCurso(curso.id).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
    for (const alumno of padron) {
      if (pendientes.delete(alumno.id)) {
        alumnos.push({ alumnoMoodleId: alumno.id, alumnoNombre: alumno.fullname.trim().slice(0, 200) });
      }
    }
    if (!pendientes.size) return alumnos;
  }
  error(403, 'Verificá la matrícula y el curso asignado a tu cuenta.');
}
