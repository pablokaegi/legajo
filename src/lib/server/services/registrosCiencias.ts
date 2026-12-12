import { and, eq, inArray } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { aulaOrales as oral, fichasApoyo as ficha } from '$lib/server/db/schema.js';

// Solo se llama tras verificar el alcance de gabinete y la matrícula activa en Moodle.
export async function leerRegistrosCiencias(cursoId: number, tareaId: number, ids: number[]) {
  if (!ids.length) return { orales: [], fichas: [] };
  const [orales, fichas] = await Promise.all([
    Number.isSafeInteger(tareaId) && tareaId > 0 ? db.select({
      alumnoMoodleId: oral.alumnoMoodleId, estado: oral.estado, versionRubrica: oral.versionRubrica,
      caudales: oral.caudales, unidades: oral.unidades, justificacion: oral.justificacion, apoyo: oral.apoyo
    }).from(oral).where(and(
      eq(oral.cursoMoodleId, cursoId), eq(oral.tareaMoodleId, tareaId), inArray(oral.alumnoMoodleId, ids)
    )).catch(() => null) : null,
    db.select({
      alumnoMoodleId: ficha.alumnoMoodleId, ajuste: ficha.ajuste, ofrecido: ficha.ofrecido,
      decision: ficha.decision, revision: ficha.revision
    }).from(ficha).where(and(
      eq(ficha.cursoMoodleId, cursoId), inArray(ficha.alumnoMoodleId, ids)
    )).catch(() => null)
  ]);
  return { orales, fichas };
}
