import { and, desc, eq, inArray, or } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { actas, actasAsistentes, actasAlumnos, actasTareas, actasVersiones } from '../db/schema.js';
import { error } from '@sveltejs/kit';
import { alcancePreceptoria, esDirectivoOAdmin } from './authz.js';
import { exigirGestion, padronesDeGestion } from './gestionEscolar.js';
import { dentroDelAlcance } from './reglasPreceptoria.js';

// ─── Schemas ───────────────────────────────────────────────────────────────────
const TareaSchema = z.object({
  descripcion: z.string().min(1).max(2000),
  responsableId: z.number().int().positive().optional(),
  dueDate: z.preprocess(v => v === '' ? undefined : v, z.string().date('Fecha inválida').optional())
});

const AsistenteSchema = z.object({
  usuarioId: z.number().int().positive(),
  rol: z.string().max(32).optional()
});

const AlumnoActaSchema = z.object({
  alumnoMoodleId: z.number().int().positive(),
  alumnoNombre: z.string().min(1).max(200)
});

export const NuevaActaSchema = z.object({
  cursoMoodleId: z.number().int().positive().optional(),
  fecha: z.string().date('Fecha inválida'),
  titulo: z.string().trim().min(1, 'El título es requerido').max(300),
  resumen: z.string().trim().min(1, 'El resumen es requerido').max(10000),
  acuerdos: z.string().max(10000).optional(),
  asistentes: z.array(AsistenteSchema).max(50).optional().default([]),
  alumnos: z.array(AlumnoActaSchema).max(200).optional().default([]),
  tareas: z.array(TareaSchema).max(50).optional().default([])
});

export const EditarActaSchema = z.object({
  titulo: z.string().trim().min(1).max(300).optional(),
  resumen: z.string().trim().min(1).max(10000).optional(),
  acuerdos: z.string().max(10000).optional(),
  estado: z.enum(['abierta', 'cerrada']).optional(),
  tareas: z.array(TareaSchema.extend({
    id: z.number().int().positive().optional(),
    estado: z.enum(['pendiente', 'en_progreso', 'completada']).optional()
  })).max(50).optional()
});

export type NuevaActaInput = z.infer<typeof NuevaActaSchema>;
export type EditarActaInput = z.infer<typeof EditarActaSchema>;

// ─── Servicio ─────────────────────────────────────────────────────────────────
export async function crearActa(
  createdBy: number,
  data: NuevaActaInput
): Promise<number> {
  await exigirGestion(createdBy);
  const alcance = await alcancePreceptoria(createdBy);
  if (!dentroDelAlcance(alcance, data.cursoMoodleId)) {
    error(403, 'Elegí un curso asignado a tu rol de preceptoría.');
  }
  if (data.cursoMoodleId) {
    const padron = (await padronesDeGestion([data.cursoMoodleId])).get(data.cursoMoodleId);
    if (!padron) error(400, 'Curso no disponible.');
    data.alumnos = [...new Set(data.alumnos.map(a => a.alumnoMoodleId))].map(alumnoMoodleId => {
      const nombre = padron.get(alumnoMoodleId);
      if (!nombre) error(400, 'Revisá la matrícula de los estudiantes seleccionados.');
      return { alumnoMoodleId, alumnoNombre: nombre.slice(0, 200) };
    });
  } else if (data.alumnos.length) {
    error(400, 'Elegí el curso de los estudiantes vinculados.');
  }
  // Sólo se permite asociar personal con acceso de gestión al mismo curso.
  const personas = [...new Set([...data.asistentes.map(a => a.usuarioId), ...data.tareas.flatMap(t => t.responsableId ? [t.responsableId] : [])])];
  for (const id of personas) {
    if (!dentroDelAlcance(await alcancePreceptoria(id), data.cursoMoodleId)) error(400, 'Revisá el personal vinculado al acta.');
  }
  return await db.transaction(async (tx) => {
    const [result] = await tx.insert(actas).values({
      cursoMoodleId: data.cursoMoodleId ?? null,
      fecha: data.fecha,
      titulo: data.titulo,
      resumen: data.resumen,
      acuerdos: data.acuerdos ?? null,
      estado: 'abierta',
      createdBy
    });
    const actaId = (result as { insertId: number }).insertId;

    if (data.asistentes.length > 0) {
      await tx.insert(actasAsistentes).values(
        data.asistentes.map((a) => ({
          actaId,
          usuarioId: a.usuarioId,
          rol: a.rol ?? null
        }))
      );
    }

    if (data.alumnos.length > 0) {
      await tx.insert(actasAlumnos).values(
        data.alumnos.map((a) => ({
          actaId,
          alumnoMoodleId: a.alumnoMoodleId,
          alumnoNombre: a.alumnoNombre
        }))
      );
    }

    if (data.tareas.length > 0) {
      await tx.insert(actasTareas).values(
        data.tareas.map((t) => ({
          actaId,
          descripcion: t.descripcion,
          responsableId: t.responsableId ?? null,
          dueDate: t.dueDate ?? null,
          estado: 'pendiente' as const
        }))
      );
    }

    return actaId;
  });
}

export async function editarActa(
  actaId: number,
  editadoPor: number,
  data: EditarActaInput
): Promise<void> {
  if (!await usuarioPuedeEditarActa(editadoPor, actaId)) error(404, 'Acta no encontrada.');
  const responsables = new Set(data.tareas?.flatMap(t => t.responsableId ? [t.responsableId] : []));
  if (responsables.size) {
    const [actual] = await db.select({ curso: actas.cursoMoodleId }).from(actas).where(eq(actas.id, actaId)).limit(1);
    for (const id of responsables) {
      if (!actual || !dentroDelAlcance(await alcancePreceptoria(id), actual.curso)) error(400, 'Revisá el responsable de la tarea.');
    }
  }
  await db.transaction(async (tx) => {
    // Guardar versión anterior antes de editar
    const [actual] = await tx.select().from(actas).where(eq(actas.id, actaId)).limit(1);
    if (!actual) throw new Error('Acta no encontrada');

    await tx.insert(actasVersiones).values({
      actaId,
      resumen: actual.resumen,
      acuerdos: actual.acuerdos ?? null,
      editadoPor
    });

    // Actualizar campos del acta
    const updates: Partial<typeof actas.$inferInsert> = {};
    if (data.titulo !== undefined) updates.titulo = data.titulo;
    if (data.resumen !== undefined) updates.resumen = data.resumen;
    if (data.acuerdos !== undefined) updates.acuerdos = data.acuerdos;
    if (data.estado !== undefined) updates.estado = data.estado;

    if (Object.keys(updates).length > 0) {
      await tx.update(actas).set(updates).where(eq(actas.id, actaId));
    }

    // Actualizar tareas si se incluyen
    if (data.tareas) {
      for (const tarea of data.tareas) {
        if (tarea.id) {
          // Condicionar por actaId: una tarea solo se edita desde SU acta.
          // Sin esto, un editor de el acta X podría sobrescribir tareas de otra acta.
          await tx
            .update(actasTareas)
            .set({
              descripcion: tarea.descripcion,
              responsableId: tarea.responsableId ?? null,
              dueDate: tarea.dueDate ?? null,
              estado: tarea.estado ?? 'pendiente'
            })
            .where(and(eq(actasTareas.id, tarea.id), eq(actasTareas.actaId, actaId)));
        } else {
          await tx.insert(actasTareas).values({
            actaId,
            descripcion: tarea.descripcion,
            responsableId: tarea.responsableId ?? null,
            dueDate: tarea.dueDate ?? null,
            estado: tarea.estado ?? 'pendiente'
          });
        }
      }
    }
  });
}

export async function obtenerActaCompleta(id: number) {
  const [acta] = await db.select().from(actas).where(eq(actas.id, id)).limit(1);
  if (!acta) return null;

  const [asistentes, alumnos, tareas, versiones] = await Promise.all([
    db.select().from(actasAsistentes).where(eq(actasAsistentes.actaId, id)),
    db.select().from(actasAlumnos).where(eq(actasAlumnos.actaId, id)),
    db.select().from(actasTareas).where(eq(actasTareas.actaId, id)),
    db.select().from(actasVersiones)
      .where(eq(actasVersiones.actaId, id))
      .orderBy(desc(actasVersiones.createdAt))
      .limit(20)
  ]);

  return { ...acta, asistentes, alumnos, tareas, versiones };
}

/**
 * Autorización a nivel objeto para ver/abrir un acta concreta.
 * Directivos y admin ven todas. El resto, solo las que creó o donde figura
 * como asistente. Recibe el acta ya cargada (createdBy + asistentes).
 */
export async function usuarioPuedeVerActa(
  usuarioId: number,
  acta: { createdBy: number; cursoMoodleId: number | null; asistentes: Array<{ usuarioId: number }>; alumnos: Array<{ alumnoMoodleId: number }> }
): Promise<boolean> {
  if (await esDirectivoOAdmin(usuarioId)) return true;
  if (acta.createdBy !== usuarioId && !acta.asistentes.some(a => a.usuarioId === usuarioId)) return false;
  const alcance = await alcancePreceptoria(usuarioId);
  if (alcance === null) return true;
  if (!acta.cursoMoodleId || !alcance.includes(acta.cursoMoodleId)) return false;
  const padron = (await padronesDeGestion([acta.cursoMoodleId])).get(acta.cursoMoodleId);
  return !!padron && acta.alumnos.every(a => padron.has(a.alumnoMoodleId));
}

/**
 * Autorización a nivel objeto para EDITAR un acta. Más estricta que ver:
 * solo el creador o un directivo/admin. Los asistentes pueden ver, no editar.
 */
export async function usuarioPuedeEditarActa(usuarioId: number, actaId: number): Promise<boolean> {
  const a = await obtenerActaCompleta(actaId);
  if (!a) return false;
  if (a.createdBy !== usuarioId) return esDirectivoOAdmin(usuarioId);
  return usuarioPuedeVerActa(usuarioId, a);
}

export async function listarActas(filtros: {
  estado?: string;
  page?: number;
  limit?: number;
  // Control de acceso: si verTodas=false, se filtra por pertenencia (creador o asistente).
  usuarioId: number;
  cursosPermitidos: number[] | null;
  verTodas: boolean;
}) {
  if (filtros.cursosPermitidos?.length === 0) return [];
  const page = Math.max(1, filtros.page ?? 1);
  const limit = Math.min(50, filtros.limit ?? 20);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (filtros.cursosPermitidos) conditions.push(inArray(actas.cursoMoodleId, filtros.cursosPermitidos));
  if (filtros.estado) conditions.push(eq(actas.estado, filtros.estado));

  // No-privilegiados: solo actas propias o donde son asistentes.
  if (!filtros.verTodas) {
    const idsComoAsistente = db
      .select({ id: actasAsistentes.actaId })
      .from(actasAsistentes)
      .where(eq(actasAsistentes.usuarioId, filtros.usuarioId));
    conditions.push(
      or(eq(actas.createdBy, filtros.usuarioId), inArray(actas.id, idsComoAsistente))
    );
  }

  return await db
    .select()
    .from(actas)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(actas.fecha), desc(actas.createdAt))
    .limit(limit)
    .offset(offset);
}

/** Lista actas incluyendo los alumnos involucrados (para filtrado client-side). */
export async function listarActasConAlumnos(filtros: Parameters<typeof listarActas>[0]) {
  const rows = await listarActas(filtros);
  if (rows.length === 0) return { lista: [], hayMas: false };

  const ids = rows.map((a) => a.id);
  const todosAlumnos = await db
    .select()
    .from(actasAlumnos)
    .where(inArray(actasAlumnos.actaId, ids as [number, ...number[]]));

  const porActa = new Map<number, typeof todosAlumnos>();
  for (const a of todosAlumnos) {
    if (!porActa.has(a.actaId)) porActa.set(a.actaId, []);
    porActa.get(a.actaId)!.push(a);
  }

  const lista = rows.map((a) => ({ ...a, alumnos: porActa.get(a.id) ?? [] }));
  if (!filtros.cursosPermitidos) return { lista, hayMas: rows.length === 20 };
  const padrones = await padronesDeGestion(rows.map(a => a.cursoMoodleId));
  const activas = lista.filter(a => {
    const padron = a.cursoMoodleId && padrones.get(a.cursoMoodleId);
    return padron && a.alumnos.every(alumno => padron.has(alumno.alumnoMoodleId));
  });
  return { lista: activas, hayMas: rows.length === 20 };
}
