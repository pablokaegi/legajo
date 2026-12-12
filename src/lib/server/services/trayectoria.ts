import { moodle } from '../moodle/client.js';
import { esGabineteOAdmin, puedeVerEvidenciasDeGabinete } from './authz.js';
import { listarAlumnosDeCurso, listarCursos } from './cursos.js';
import { consultarTrayectoria } from './trayectoriaDatos.js';

// La ruta exige sesión de gabinete. Cada lectura revalida el rol y el alcance específico
// del curso. El servicio de cursos pide solo matrículas activas con rol de estudiante.
export function leerTrayectoria(usuarioId: number, alumnoId: number | null = null) {
  return consultarTrayectoria(usuarioId, alumnoId, {
    esGabineteOAdmin, puedeVerEvidenciasDeGabinete, listarCursos: () => listarCursos(true), listarAlumnosDeCurso,
    getGradeItems: (curso, alumno) => moodle.getGradeItems(curso, alumno)
  });
}
