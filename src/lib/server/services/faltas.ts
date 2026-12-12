import { hoyCordoba } from '../../../routes/preceptor/fecha.js';
import { and, desc, eq, inArray, like, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { faltas, faltasAlumnos } from '../db/schema.js';

// ─── Schemas de validación ─────────────────────────────────────────────────────
export const AlumnoFaltaSchema = z.object({
  alumnoMoodleId: z.number().int().positive(),
  alumnoNombre: z.string().min(1).max(200),
  nota: z.string().max(1000).optional()
});

export const NuevaFaltaSchema = z.object({
  fecha: z.string().date('Fecha inválida').refine(
    (f) => f <= hoyCordoba(),
    'La fecha no puede ser futura'
  ),
  tipo: z.enum(['ausente', 'retraso', 'salida_anticipada', 'otra']),
  descripcion: z.string().max(2000).optional(),
  cursoMoodleId: z.number().int().positive(),
  cursoNombre: z.string().min(1).max(200),
  alumnos: z.array(AlumnoFaltaSchema).min(1, 'Seleccioná al menos un alumno').max(500),
  estado: z.enum(['registrada', 'confirmada']).default('registrada'),
  visibilidad: z.enum(['publica', 'interna']).default('publica')
});

export type NuevaFaltaInput = z.infer<typeof NuevaFaltaSchema>;

// ─── Servicio ─────────────────────────────────────────────────────────────────
export async function crearFalta(
  preceptorId: number,
  data: NuevaFaltaInput
): Promise<number> {
  return await db.transaction(async (tx) => {
    const [result] = await tx.insert(faltas).values({
      fecha: data.fecha,
      tipo: data.tipo,
      descripcion: data.descripcion ?? null,
      preceptorId,
      cursoMoodleId: data.cursoMoodleId,
      cursoNombre: data.cursoNombre,
      estado: data.estado,
      visibilidad: data.visibilidad
    });

    const faltaId = (result as { insertId: number }).insertId;

    await tx.insert(faltasAlumnos).values(
      data.alumnos.map((a) => ({
        faltaId,
        alumnoMoodleId: a.alumnoMoodleId,
        alumnoNombre: a.alumnoNombre,
        nota: a.nota ?? null
      }))
    );

    return faltaId;
  });
}

export async function listarFaltas(filtros: {
  preceptorId?: number;
  cursoMoodleId?: number;
  cursosPermitidos: number[] | null;
  cursosInternos?: number[] | null;
  alumnoMoodleId?: number;
  cursoQ?: string;   // búsqueda por nombre de curso (LIKE)
  alumnoQ?: string;  // búsqueda por nombre de alumno en faltas_alumnos (LIKE)
  page?: number;
  limit?: number;
}) {
  if (filtros.cursosPermitidos?.length === 0) return [];
  const page = Math.max(1, filtros.page ?? 1);
  const limit = Math.min(100, filtros.limit ?? 20);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (filtros.preceptorId) conditions.push(eq(faltas.preceptorId, filtros.preceptorId));
  if (filtros.cursoMoodleId) conditions.push(eq(faltas.cursoMoodleId, filtros.cursoMoodleId));
  if (filtros.cursosPermitidos) conditions.push(inArray(faltas.cursoMoodleId, filtros.cursosPermitidos));
  if (filtros.cursosInternos !== null) {
    const publica = eq(faltas.visibilidad, 'publica');
    conditions.push(filtros.cursosInternos?.length ? or(publica, inArray(faltas.cursoMoodleId, filtros.cursosInternos)) : publica);
  }
  if (filtros.cursoQ) conditions.push(like(faltas.cursoNombre, `%${filtros.cursoQ}%`));

  // Filtrar antes de paginar. Si se indican ambos, deben coincidir en la misma fila.
  if (filtros.alumnoQ || filtros.alumnoMoodleId) {
    const seleccion = db.select({ faltaId: faltasAlumnos.faltaId }).from(faltasAlumnos)
      .where(and(
        filtros.alumnoQ ? like(faltasAlumnos.alumnoNombre, `%${filtros.alumnoQ}%`) : undefined,
        filtros.alumnoMoodleId ? eq(faltasAlumnos.alumnoMoodleId, filtros.alumnoMoodleId) : undefined
      ));
    conditions.push(inArray(faltas.id, seleccion));
  }

  let query = db
    .select()
    .from(faltas)
    .orderBy(desc(faltas.fecha), desc(faltas.createdAt))
    .limit(limit)
    .offset(offset);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as typeof query;
  }

  return await query;
}

export async function confirmarFalta(id: number, cursoMoodleId: number) {
  const [resultado] = await db.update(faltas)
    .set({ estado: 'confirmada', updatedAt: new Date() })
    .where(and(eq(faltas.id, id), eq(faltas.cursoMoodleId, cursoMoodleId), eq(faltas.estado, 'registrada')));
  return resultado.affectedRows === 1;
}

export async function listarFaltasConAlumnos(filtros: Parameters<typeof listarFaltas>[0]) {
  const rows = await listarFaltas(filtros);
  if (rows.length === 0) return [];

  const ids = rows.map((f) => f.id);
  const todosAlumnos = await db
    .select()
    .from(faltasAlumnos)
    .where(inArray(faltasAlumnos.faltaId, ids));

  const porFalta = new Map<number, typeof todosAlumnos>();
  for (const a of todosAlumnos) {
    if (!porFalta.has(a.faltaId)) porFalta.set(a.faltaId, []);
    porFalta.get(a.faltaId)!.push(a);
  }

  return rows.map((f) => ({ ...f, alumnos: porFalta.get(f.id) ?? [] }));
}

export async function obtenerFaltaConAlumnos(id: number) {
  const [falta] = await db.select().from(faltas).where(eq(faltas.id, id)).limit(1);
  if (!falta) return null;

  const alumnos = await db
    .select()
    .from(faltasAlumnos)
    .where(eq(faltasAlumnos.faltaId, id));

  return { ...falta, alumnos };
}

export async function contarFaltasPorAlumno(alumnoMoodleId: number): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(faltasAlumnos)
    .where(eq(faltasAlumnos.alumnoMoodleId, alumnoMoodleId));
  return Number(row?.count ?? 0);
}
