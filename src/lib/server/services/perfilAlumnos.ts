// Perfil integrado del alumno: cruza datos de conducta de legajo
// (observaciones, faltas, amonestaciones) con las notas académicas de Moodle.

import { error } from '@sveltejs/kit';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { observaciones, faltas, faltasAlumnos, amonestaciones } from '../db/schema.js';
import { listarCursos, listarAlumnosDeCurso } from './cursos.js';
import { moodle } from '../moodle/client.js';
import { media } from '../agrupamientos/stats.js';

export interface ConductaAlumno {
  actitud: number | null;        // promedio de las observaciones
  participacion: number | null;  // promedio de las observaciones
  tareasOk: number | null;       // % de tareas completas
  observacionesCount: number;
  faltas: number;
  amonestaciones: number;
}

/** Un fallo de Moodle no habilita reconstruir el padrón a partir de votos históricos. */
export async function matriculaComprobada(cursoId: number) {
  const [cursos, alumnos] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(cursoId)])
    .catch(() => error(503, 'No se pudo verificar el curso y su matrícula.'));
  if (!cursos.some(c => c.id === cursoId)) error(404, 'Curso no disponible.');
  return alumnos;
}

/** Solo indicadores numéricos del curso autorizado. No consultar textos ni faltas internas. */
export async function obtenerConducta(cursoId: number, alumnoIds: number[]): Promise<Map<number, ConductaAlumno>> {
  const result = new Map<number, ConductaAlumno>();
  if (alumnoIds.length === 0) return result;

  const [obs, fal, amo] = await Promise.all([
    // Las valoraciones por excepción quedan en el promedio del curso que las originó.
    db.select({
      alumnoMoodleId: observaciones.alumnoMoodleId, actitud: observaciones.actitud,
      participacion: observaciones.participacion, tareaCompleta: observaciones.tareaCompleta
    }).from(observaciones).where(and(eq(observaciones.cursoMoodleId, cursoId),
      inArray(observaciones.alumnoMoodleId, alumnoIds), isNull(observaciones.claseId))),
    db.select({ alumnoMoodleId: faltasAlumnos.alumnoMoodleId })
      .from(faltasAlumnos).innerJoin(faltas, eq(faltas.id, faltasAlumnos.faltaId))
      .where(and(eq(faltas.cursoMoodleId, cursoId), eq(faltas.visibilidad, 'publica'),
        inArray(faltasAlumnos.alumnoMoodleId, alumnoIds))),
    db.select({ alumnoMoodleId: amonestaciones.alumnoMoodleId }).from(amonestaciones)
      .where(and(eq(amonestaciones.cursoMoodleId, cursoId), inArray(amonestaciones.alumnoMoodleId, alumnoIds)))
  ]);

  for (const id of alumnoIds) {
    const o = obs.filter((x) => x.alumnoMoodleId === id);
    const actitudes = o.map((x) => x.actitud).filter((n): n is number => n != null);
    const participaciones = o.map((x) => x.participacion).filter((n): n is number => n != null);
    const tareas = o.map((x) => x.tareaCompleta).filter((b): b is boolean => b != null);
    result.set(id, {
      actitud: actitudes.length ? Math.round(media(actitudes) * 10) / 10 : null,
      participacion: participaciones.length ? Math.round(media(participaciones) * 10) / 10 : null,
      tareasOk: tareas.length ? Math.round((tareas.filter(Boolean).length / tareas.length) * 100) : null,
      observacionesCount: o.length,
      faltas: fal.filter((x) => x.alumnoMoodleId === id).length,
      amonestaciones: amo.filter((x) => x.alumnoMoodleId === id).length
    });
  }
  return result;
}

/**
 * Notas académicas desde Moodle (nota total del curso, 0-100).
 * Hace una llamada al web service por alumno: usar sólo cuando se necesita.
 */
export async function obtenerNotasMoodle(
  cursoId: number,
  alumnoIds: number[]
): Promise<Map<number, number | null>> {
  const result = new Map<number, number | null>();
  for (const id of alumnoIds) {
    try {
      const g = await moodle.getGradeItems(cursoId, id);
      const total = g.gradeitems.find((it) => it.itemtype === 'course' &&
        !it.gradeishidden && !it.gradehiddenbydate && !it.gradeneedsupdate);
      result.set(id, total?.gradepercent ?? null);
    } catch {
      result.set(id, null);
    }
  }
  return result;
}
