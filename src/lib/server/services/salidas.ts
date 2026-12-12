import { and, desc, eq, gte, inArray, isNull, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { error } from '@sveltejs/kit';
import { z } from 'zod';
import { db } from '../db/index.js';
import { salidas, salidasAutorizaciones as permisos } from '../db/schema.js';
import { alcancePreceptoria } from './authz.js';
import { listarCursos, listarAlumnosDeCurso, verificarAlumnosDelCurso } from './cursos.js';
import { exigirGestion, verificarVinculados } from './gestionEscolar.js';
import { hoyCordoba } from '../../../routes/preceptor/fecha.js';
import { admiteEntregas, fechaSalida, identificador, puedeAbrirSalida, tokenValido } from '../../salidas.js';

export const datosSalida = z.object({
  titulo: z.string().trim().min(1).max(200),
  fecha: z.string().date().refine(fecha => fecha >= hoyCordoba()),
  destino: z.string().trim().min(1).max(300),
  responsableNombre: z.string().trim().min(1).max(200),
  descripcion: z.string().trim().max(3000).transform(s => s || null),
  costoEstimado: z.string().trim().max(50).transform(s => s || null),
  notas: z.string().trim().max(2000).transform(s => s || null),
  cantidadAlumnos: z.union([z.literal('').transform(() => null), z.coerce.number().int().min(1).max(500)])
});

async function alcanceGestion(usuarioId: number) {
  await exigirGestion(usuarioId);
  return alcancePreceptoria(usuarioId);
}

export async function cursosDeSalidas(usuarioId: number) {
  const alcance = await alcanceGestion(usuarioId);
  const cursos = await listarCursos().catch(() => error(503, 'No se pudieron verificar los cursos en Moodle.'));
  return cursos.filter(c => puedeAbrirSalida(alcance, c.id))
    .map(c => ({ id: c.id, nombre: (c.displayname || c.fullname).trim().slice(0, 200) }));
}

// La lista nunca transporta notas, documentos ni claves de entrega.
const resumen = {
  id: salidas.id, titulo: salidas.titulo, estado: salidas.estado, fecha: salidas.fecha,
  destino: salidas.destino, cursoNombre: salidas.cursoNombre, responsableNombre: salidas.responsableNombre
};

export async function listarSalidas(usuarioId: number, pagina: number, estado?: string) {
  const alcance = await alcanceGestion(usuarioId);
  if (alcance?.length === 0) return [];
  const rows = await db.select(resumen).from(salidas).where(and(
    alcance ? inArray(salidas.cursoMoodleId, alcance) : undefined, estado ? eq(salidas.estado, estado) : undefined
  )).orderBy(desc(salidas.fecha), desc(salidas.id)).limit(31).offset((pagina - 1) * 30);
  return rows.map(s => ({ ...s, fecha: fechaSalida(s.fecha) }));
}

export async function crearSalida(usuarioId: number, cursoId: number, campos: z.output<typeof datosSalida>) {
  const curso = (await cursosDeSalidas(usuarioId)).find(c => c.id === cursoId);
  if (!curso) error(403, 'Revisá el curso asignado a tu cuenta.');
  const [result] = await db.insert(salidas).values({
    ...campos, cursoMoodleId: curso.id, cursoNombre: curso.nombre, estado: 'borrador',
    createdBy: usuarioId, uploadToken: randomUUID()
  });
  return result.insertId;
}

export async function salidaGestion(usuarioId: number, parametro: string) {
  const alcance = await alcanceGestion(usuarioId);
  const id = identificador(parametro);
  if (!id) error(404, 'Salida no disponible.');
  const [salida] = await db.select({
    ...resumen, cursoMoodleId: salidas.cursoMoodleId, cantidadAlumnos: salidas.cantidadAlumnos,
    costoEstimado: salidas.costoEstimado, descripcion: salidas.descripcion, notas: salidas.notas
  }).from(salidas).where(eq(salidas.id, id)).limit(1);
  if (!salida || !puedeAbrirSalida(alcance, salida.cursoMoodleId)) error(404, 'Salida no disponible.');
  return { ...salida, fecha: fechaSalida(salida.fecha) };
}

type SalidaGestion = Awaited<ReturnType<typeof salidaGestion>>;

export async function registroSalida(usuarioId: number, parametro: string) {
  const salida = await salidaGestion(usuarioId, parametro);
  const filas = await db.select({
    id: permisos.id, alumno: permisos.alumnoMoodleId, fecha: permisos.documentoSubidoAt,
    archivo: permisos.documentoPath
  }).from(permisos).where(eq(permisos.salidaId, salida.id));
  const curso = salida.cursoMoodleId;
  let alumnos: { id: number; nombre: string }[];
  if (curso) {
    if (!(await cursosDeSalidas(usuarioId)).some(c => c.id === curso)) error(404, 'Curso no disponible.');
    const padron = await listarAlumnosDeCurso(curso).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
    alumnos = padron.map(a => ({ id: a.id, nombre: a.fullname }));
  } else {
    // Archivo anterior al vínculo de curso. Solo gestión institucional y sin nuevas entregas.
    const vigentes = await verificarVinculados(usuarioId, filas.map(a => a.alumno));
    alumnos = vigentes.map(a => ({ id: a.alumnoMoodleId, nombre: a.alumnoNombre }));
  }
  const porAlumno = new Map(filas.map(a => [a.alumno, a]));
  const autorizaciones = alumnos.flatMap(a => {
    const f = porAlumno.get(a.id);
    if (!f) return [];
    return [{
      id: f.id, alumnoNombre: a.nombre, documentoSubidoAt: f.fecha,
      recibido: !!f.archivo, imagen: !!f.archivo && /\.(png|webp|jpe?g)$/i.test(f.archivo)
    }];
  });
  return {
    salida, autorizaciones, disponibles: alumnos.filter(a => !porAlumno.has(a.id)),
    fueraDePadron: filas.length - autorizaciones.length,
    vigente: admiteEntregas(salida, hoyCordoba())
  };
}

export async function agregarAutorizaciones(usuarioId: number, salida: SalidaGestion, ids: number[]) {
  const curso = salida.cursoMoodleId;
  if (!curso || !admiteEntregas(salida, hoyCordoba())) return false;
  const alumnos = await verificarVinculados(usuarioId, ids, curso);
  return db.transaction(async tx => {
    const [activa] = await tx.select({ id: salidas.id }).from(salidas).where(and(
      eq(salidas.id, salida.id), eq(salidas.cursoMoodleId, curso), eq(salidas.estado, 'aprobado'),
      gte(salidas.fecha, hoyCordoba())
    )).for('update');
    if (!activa) return false;
    const existentes = new Set((await tx.select({ id: permisos.alumnoMoodleId })
      .from(permisos).where(eq(permisos.salidaId, salida.id))).map(a => a.id));
    const nuevos = alumnos.filter(a => !existentes.has(a.alumnoMoodleId));
    if (nuevos.length) await tx.insert(permisos).values(nuevos.map(a => ({
      ...a, salidaId: salida.id, uploadToken: randomUUID()
    })));
    return true;
  });
}

// Los enlaces solo se recuperan para un destinatario por acción, nunca con la lista.
export async function prepararEntrega(usuarioId: number, salida: SalidaGestion, id: number, renovar: boolean) {
  if (!salida.cursoMoodleId || !admiteEntregas(salida, hoyCordoba())) return null;
  const condicion = and(eq(permisos.id, id), eq(permisos.salidaId, salida.id), isNull(permisos.documentoPath));
  const [a] = await db.select({ alumno: permisos.alumnoMoodleId, token: permisos.uploadToken })
    .from(permisos).where(condicion).limit(1);
  if (!a) return null;
  await verificarVinculados(usuarioId, [a.alumno], salida.cursoMoodleId);
  if (!renovar) return a.token;
  const token = randomUUID();
  const [result] = await db.update(permisos).set({ uploadToken: token })
    .where(and(condicion, eq(permisos.uploadToken, a.token)));
  return result.affectedRows === 1 ? token : null;
}

export async function archivoAutorizado(usuarioId: number, parametro: string, aut: string) {
  const salida = await salidaGestion(usuarioId, parametro);
  const id = identificador(aut);
  if (!id) error(404, 'Archivo no disponible.');
  const [a] = await db.select({ alumno: permisos.alumnoMoodleId, archivo: permisos.documentoPath })
    .from(permisos).where(and(eq(permisos.id, id), eq(permisos.salidaId, salida.id))).limit(1);
  if (!a?.archivo) error(404, 'Archivo no disponible.');
  await verificarVinculados(usuarioId, [a.alumno], salida.cursoMoodleId ?? undefined);
  return a.archivo;
}

// La familia puede presentar un documento una sola vez. No puede descargarlo ni consultar la nómina.
export async function entregaPendiente(token: unknown) {
  if (!tokenValido(token)) return null;
  const [a] = await db.select({
    id: permisos.id, alumno: permisos.alumnoMoodleId, salida: salidas.id, curso: salidas.cursoMoodleId,
    titulo: salidas.titulo, destino: salidas.destino, fecha: salidas.fecha
  }).from(permisos).innerJoin(salidas, eq(permisos.salidaId, salidas.id)).where(and(
    eq(permisos.uploadToken, token), isNull(permisos.documentoPath),
    eq(salidas.estado, 'aprobado'), gte(salidas.fecha, hoyCordoba())
  )).limit(1);
  if (!a?.curso) return null;
  const alumno = await verificarAlumnosDelCurso(a.curso, [a.alumno]).catch(() => null);
  if (!alumno) return null;
  return { id: a.id, salida: a.salida, curso: a.curso, fecha: fechaSalida(a.fecha), titulo: a.titulo, destino: a.destino };
}

export async function registrarEntrega(a: NonNullable<Awaited<ReturnType<typeof entregaPendiente>>>, token: string, ruta: string) {
  // Verificar otra vez al escribir. Si otro envío, una revocación o un cierre ganó la carrera, no se pisa el documento.
  const [result] = await db.update(permisos)
    .set({ documentoPath: ruta, documentoNombre: 'Autorización', documentoSubidoAt: new Date(), uploadToken: randomUUID() })
    .where(and(
      eq(permisos.id, a.id), eq(permisos.salidaId, a.salida), eq(permisos.uploadToken, token), isNull(permisos.documentoPath),
      sql`exists (select 1 from ${salidas} where ${salidas.id} = ${a.salida} and ${salidas.cursoMoodleId} = ${a.curso}
        and ${salidas.estado} = 'aprobado' and ${salidas.fecha} >= ${hoyCordoba()})`
    ));
  return result.affectedRows === 1;
}
