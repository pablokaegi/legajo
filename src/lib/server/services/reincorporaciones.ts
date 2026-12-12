import { and, desc, eq, inArray, isNull, like } from 'drizzle-orm';
import { error } from '@sveltejs/kit';
import { z } from 'zod';
import { hoyCordoba } from '../../../routes/preceptor/fecha.js';
import { db } from '../db/index.js';
import { reincorporaciones } from '../db/schema.js';
import { alcancePreceptoria, esDirectivoOAdmin } from './authz.js';
import { exigirGestion, registrosEnMatricula, verificarVinculados } from './gestionEscolar.js';
import { obtenerFaltaConAlumnos } from './faltas.js';
import { enlaceDeRespaldo, faltaVinculable } from './reglasPreceptoria.js';

const datos = z.object({
  cursoMoodleId: z.number().int().positive(),
  fechaReincorporacion: z.string().date('Fecha inválida').refine(
    f => f <= hoyCordoba(), 'La fecha no puede ser futura.'
  ),
  observaciones: z.string().trim().max(3000).optional(),
  documentoUrl: z.string().trim().max(500).refine(enlaceDeRespaldo, 'Usá un enlace HTTPS sin credenciales.').optional(),
  linkedFaltaId: z.number().int().positive().optional()
});

const estudiante = z.object({ alumnoMoodleId: z.number().int().positive() });
export const NuevaReincorporacionSchema = datos.merge(estudiante);
export const SolicitudesSchema = datos.extend({ alumnos: z.array(estudiante).min(1).max(500) });
export const ResolucionSchema = z.string().trim().min(1).max(200);

// Aun si el formulario envía autorizadoPor o resolucion, el registro nace pendiente.
// Una sola operación evita que una solicitud múltiple se guarde a medias.
export async function solicitarReincorporaciones(preceptorId: number, data: z.infer<typeof SolicitudesSchema>) {
  await exigirGestion(preceptorId);
  const { cursoMoodleId, fechaReincorporacion, observaciones, documentoUrl, linkedFaltaId } = data;
  const ids = data.alumnos.map(a => a.alumnoMoodleId);
  const alumnos = await verificarVinculados(preceptorId, ids, cursoMoodleId);
  if (linkedFaltaId) {
    const falta = await obtenerFaltaConAlumnos(linkedFaltaId);
    if (!faltaVinculable(falta, cursoMoodleId, ids, fechaReincorporacion)) {
      error(400, 'Verificá el curso, los estudiantes y la fecha de la falta vinculada.');
    }
  }
  const [result] = await db.insert(reincorporaciones).values(alumnos.map(a => ({
    ...a, cursoMoodleId, fechaReincorporacion, observaciones, documentoUrl, linkedFaltaId, preceptorId
  })));
  return { id: result.insertId, total: alumnos.length };
}

export async function autorizarReincorporacion(usuarioId: number, id: number, resolucion: string) {
  if (!await esDirectivoOAdmin(usuarioId)) error(403, 'Solo Dirección puede confirmar una reincorporación.');
  const [r] = await db.select().from(reincorporaciones).where(eq(reincorporaciones.id, id)).limit(1);
  if (!r?.cursoMoodleId || r.autorizadoPor !== null || r.resolucion !== null) return false;
  await verificarVinculados(usuarioId, [r.alumnoMoodleId], r.cursoMoodleId);
  const [resultado] = await db.update(reincorporaciones)
    .set({ autorizadoPor: usuarioId, resolucion: ResolucionSchema.parse(resolucion) })
    .where(and(eq(reincorporaciones.id, id), eq(reincorporaciones.cursoMoodleId, r.cursoMoodleId),
      eq(reincorporaciones.alumnoMoodleId, r.alumnoMoodleId),
      isNull(reincorporaciones.autorizadoPor), isNull(reincorporaciones.resolucion)));
  return resultado.affectedRows === 1;
}

export async function listarReincorporaciones(usuarioId: number, filtros: {
  alumnoMoodleId?: number;
  alumnoQ?: string;
  cursoMoodleId?: number;
  page: number;
}) {
  await exigirGestion(usuarioId);
  const alcance = await alcancePreceptoria(usuarioId);
  if (alcance?.length === 0) return { lista: [], hayMas: false };
  const condiciones = [];
  if (alcance) condiciones.push(inArray(reincorporaciones.cursoMoodleId, alcance));
  if (filtros.cursoMoodleId) condiciones.push(eq(reincorporaciones.cursoMoodleId, filtros.cursoMoodleId));
  if (filtros.alumnoMoodleId) condiciones.push(eq(reincorporaciones.alumnoMoodleId, filtros.alumnoMoodleId));
  if (filtros.alumnoQ) condiciones.push(like(reincorporaciones.alumnoNombre, `%${filtros.alumnoQ}%`));
  const registros = await db.select().from(reincorporaciones)
    .where(and(...condiciones))
    .orderBy(desc(reincorporaciones.fechaReincorporacion), desc(reincorporaciones.id))
    .limit(21).offset((filtros.page - 1) * 20);
  const permitidos = await registrosEnMatricula(registros.slice(0, 20), alcance);
  const lista = permitidos.map(r => ({
    ...r, documentoUrl: enlaceDeRespaldo(r.documentoUrl) ? r.documentoUrl : null
  }));
  return { lista, hayMas: registros.length > 20 };
}
