import { eq, and, desc, sql, like, inArray, or } from 'drizzle-orm';
import { error } from '@sveltejs/kit';
import { alcanceCursos, esDirectivoOAdmin, esStaff } from './authz.js';
import { listarAlumnosDeCurso, listarCursos } from './cursos.js';
import { fechaDeClaseValida } from '../../informes/fecha.js';
import { z } from 'zod';
import { db } from '../db/index.js';
import { observaciones } from '../db/schema.js';
import type { Observacion } from '../db/schema.js';

export const ObservacionSchema = z.object({
  alumnoMoodleId: z.number().int().positive(),
  alumnoNombre: z.string().min(1).max(200),
  cursoMoodleId: z.number().int().positive(),
  cursoNombre: z.string().min(1).max(200),
  actitud: z.number().int().min(1).max(5).optional().nullable(),
  tareaCompleta: z.boolean().optional().nullable(),
  participacion: z.number().int().min(1).max(5).optional().nullable(),
  observacionTexto: z.string().max(500).optional().nullable(),
  fecha: z.string().refine(val => fechaDeClaseValida(val), 'Elegí una fecha válida hasta hoy.')
});

export type ObservacionInput = z.infer<typeof ObservacionSchema>;

// Campos compartidos (sin alumno) para observaciones masivas
export const ObservacionBaseSchema = ObservacionSchema.omit({
  alumnoMoodleId: true,
  alumnoNombre: true
});
export type ObservacionBase = z.infer<typeof ObservacionBaseSchema>;

// Escapa los wildcards de LIKE (% y _) para que la busqueda sea literal.
function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, '\\$&');
}

export async function crearObservacion(
  usuarioId: number,
  input: ObservacionInput
): Promise<number> {
  const validated = ObservacionSchema.parse(input);

  const result = await db.insert(observaciones).values({
    usuarioId,
    ...validated
  });

  return Number(result[0].insertId);
}

export async function crearObservacionesBulk(
  usuarioId: number,
  alumnos: Array<{ alumnoMoodleId: number; alumnoNombre: string }>,
  base: ObservacionBase
): Promise<number> {
  if (alumnos.length === 0) return 0;

  const validatedBase = ObservacionBaseSchema.parse(base);
  const rows = alumnos.map(a => ({
    usuarioId,
    alumnoMoodleId: a.alumnoMoodleId,
    alumnoNombre: a.alumnoNombre,
    ...validatedBase
  }));

  await db.insert(observaciones).values(rows);
  return rows.length;
}

export async function obtenerHistorialAlumno(
  alumnoMoodleId: number
): Promise<Observacion[]> {
  return db
    .select()
    .from(observaciones)
    .where(eq(observaciones.alumnoMoodleId, alumnoMoodleId))
    .orderBy(desc(observaciones.fecha));
}

export async function obtenerHistorialCurso(
  cursoMoodleId: number
): Promise<Observacion[]> {
  return db
    .select()
    .from(observaciones)
    .where(eq(observaciones.cursoMoodleId, cursoMoodleId))
    .orderBy(desc(observaciones.fecha));
}

export async function obtenerHistorialUsuario(
  usuarioId: number
): Promise<Observacion[]> {
  return db
    .select()
    .from(observaciones)
    .where(eq(observaciones.usuarioId, usuarioId))
    .orderBy(desc(observaciones.fecha));
}

// Historial, API y archivos internos comparten el mismo alcance. Filtrar por
// texto nunca concede permisos ni establece la identidad de un estudiante.
export async function obtenerHistorialFiltrado(opts: {
  usuarioId: number;
  alumno?: string;
  curso?: string;
  limit?: number;
  offset?: number;
}): Promise<{ observaciones: Observacion[]; total: number }> {
  const { limit = 20, offset = 0 } = opts;
  const [staff, supervision, cursosPermitidos] = await Promise.all([
    esStaff(opts.usuarioId), esDirectivoOAdmin(opts.usuarioId), alcanceCursos(opts.usuarioId)
  ]);
  if (!staff) error(403, 'El historial está reservado al personal de la institución.');
  if (cursosPermitidos?.length === 0) return { observaciones: [], total: 0 };

  const conditions = [];
  if (!supervision) {
    conditions.push(eq(observaciones.usuarioId, opts.usuarioId));
  }
  if (cursosPermitidos) conditions.push(inArray(observaciones.cursoMoodleId, cursosPermitidos));
  if (opts.alumno) conditions.push(like(observaciones.alumnoNombre, `%${escapeLike(opts.alumno)}%`));
  if (opts.curso) conditions.push(like(observaciones.cursoNombre, `%${escapeLike(opts.curso)}%`));

  const conRegistros = await db.selectDistinct({ id: observaciones.cursoMoodleId })
    .from(observaciones).where(and(...conditions));
  if (!conRegistros.length) return { observaciones: [], total: 0 };
  const ids = new Set(conRegistros.map(c => c.id));
  const cursos = (await listarCursos(true).catch(() => error(503, 'No se pudo verificar el catálogo de Moodle.')))
    .filter(c => ids.has(c.id));
  // Comprobar cada par antes de paginar y contar. La matrícula en otra
  // materia nunca autoriza mostrar una observación de este curso.
  const reglas = [];
  const padrones = new Map<number, { nombre: string; alumnos: Map<number, string> }>();
  for (let i = 0; i < cursos.length; i += 4) {
    await Promise.all(cursos.slice(i, i + 4).map(async curso => {
      const filas = await listarAlumnosDeCurso(curso.id).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
      const alumnos = new Map(filas.map(a => [a.id, a.fullname]));
      if (alumnos.size) padrones.set(curso.id, { nombre: curso.displayname || curso.fullname, alumnos });
    }));
  }
  for (const [id, padron] of padrones) {
    reglas.push(and(eq(observaciones.cursoMoodleId, id), inArray(observaciones.alumnoMoodleId, [...padron.alumnos.keys()])));
  }
  if (!reglas.length) return { observaciones: [], total: 0 };
  const where = and(...conditions, or(...reglas));

  const [rows, totalResult] = await Promise.all([
    db
      .select()
      .from(observaciones)
      .where(where)
      .orderBy(desc(observaciones.fecha), desc(observaciones.id))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(observaciones)
      .where(where)
  ]);

  return {
    observaciones: rows.map(obs => {
      const padron = padrones.get(obs.cursoMoodleId)!;
      return { ...obs, alumnoNombre: padron.alumnos.get(obs.alumnoMoodleId)!, cursoNombre: padron.nombre };
    }),
    total: Number(totalResult[0]?.count ?? 0)
  };
}
