import { hoyCordoba } from '../../../routes/preceptor/fecha.js';
import { and, desc, eq, inArray, like } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { amonestaciones } from '../db/schema.js';

// ─── Schemas ───────────────────────────────────────────────────────────────────
export const NuevaAmonestacionSchema = z.object({
  alumnoMoodleId: z.number().int().positive(),
  alumnoNombre: z.string().min(1).max(200),
  fecha: z.string().date('Fecha inválida').refine(
    (f) => f <= hoyCordoba(),
    'La fecha no puede ser futura'
  ),
  gravedad: z.enum(['leve', 'mediana', 'grave']),
  motivo: z.string().trim().min(1, 'El motivo es requerido').max(3000),
  accionesSugeridas: z.string().max(2000).optional(),
  cursoMoodleId: z.number().int().positive(),
  cursoNombre: z.string().max(200).optional()
});

export const NuevaAmonestacionBulkSchema = z.object({
  alumnos: z.array(z.object({
    alumnoMoodleId: z.number().int().positive(),
    alumnoNombre: z.string().min(1).max(200)
  })).min(1).max(500),
  fecha: z.string().date('Fecha inválida').refine(
    (f) => f <= hoyCordoba(),
    'La fecha no puede ser futura'
  ),
  gravedad: z.enum(['leve', 'mediana', 'grave']),
  motivo: z.string().trim().min(1).max(3000),
  accionesSugeridas: z.string().max(2000).optional(),
  cursoMoodleId: z.number().int().positive(),
  cursoNombre: z.string().max(200).optional()
});

export type NuevaAmonestacionInput = z.infer<typeof NuevaAmonestacionSchema>;
export type NuevaAmonestacionBulkInput = z.infer<typeof NuevaAmonestacionBulkSchema>;

// ─── Servicio ─────────────────────────────────────────────────────────────────
export async function crearAmonestacion(
  preceptorId: number,
  data: NuevaAmonestacionInput
): Promise<number> {
  const [result] = await db.insert(amonestaciones).values({
    alumnoMoodleId: data.alumnoMoodleId,
    alumnoNombre: data.alumnoNombre,
    fecha: data.fecha,
    gravedad: data.gravedad,
    motivo: data.motivo,
    preceptorId,
    accionesSugeridas: data.accionesSugeridas ?? null,
    cursoMoodleId: data.cursoMoodleId ?? null,
    cursoNombre: data.cursoNombre ?? null
  });
  return (result as { insertId: number }).insertId;
}

export async function crearAmonestacionesBulk(
  preceptorId: number,
  data: NuevaAmonestacionBulkInput
): Promise<number[]> {
  const ids: number[] = [];
  for (const alumno of data.alumnos) {
    const id = await crearAmonestacion(preceptorId, {
      alumnoMoodleId: alumno.alumnoMoodleId,
      alumnoNombre: alumno.alumnoNombre,
      fecha: data.fecha,
      gravedad: data.gravedad,
      motivo: data.motivo,
      accionesSugeridas: data.accionesSugeridas,
      cursoMoodleId: data.cursoMoodleId,
      cursoNombre: data.cursoNombre
    });
    ids.push(id);
  }
  return ids;
}

export async function listarAmonestaciones(filtros: {
  preceptorId?: number;
  alumnoMoodleId?: number;
  cursosPermitidos: number[] | null;
  cursoMoodleId?: number;
  alumnoQ?: string;  // búsqueda por nombre de alumno (LIKE)
  cursoQ?: string;   // búsqueda por nombre de curso (LIKE)
  gravedad?: string;
  page?: number;
  limit?: number;
}) {
  if (filtros.cursosPermitidos?.length === 0) return [];
  const page = Math.max(1, filtros.page ?? 1);
  const limit = Math.min(100, filtros.limit ?? 20);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (filtros.preceptorId) conditions.push(eq(amonestaciones.preceptorId, filtros.preceptorId));
  if (filtros.alumnoMoodleId) conditions.push(eq(amonestaciones.alumnoMoodleId, filtros.alumnoMoodleId));
  if (filtros.cursoMoodleId) conditions.push(eq(amonestaciones.cursoMoodleId, filtros.cursoMoodleId));
  if (filtros.cursosPermitidos) conditions.push(inArray(amonestaciones.cursoMoodleId, filtros.cursosPermitidos));
  if (filtros.alumnoQ) conditions.push(like(amonestaciones.alumnoNombre, `%${filtros.alumnoQ}%`));
  if (filtros.cursoQ) conditions.push(like(amonestaciones.cursoNombre, `%${filtros.cursoQ}%`));
  if (filtros.gravedad) conditions.push(eq(amonestaciones.gravedad, filtros.gravedad));

  let query = db
    .select()
    .from(amonestaciones)
    .orderBy(desc(amonestaciones.fecha), desc(amonestaciones.createdAt))
    .limit(limit)
    .offset(offset);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }

  return await query;
}
