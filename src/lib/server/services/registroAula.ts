import { error, redirect } from '@sveltejs/kit';
import { and, eq, gte, inArray, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { faltas, faltasAlumnos } from '../db/schema.js';
import { puedeEvaluarCurso, puedeVerEvidenciasDeGabinete } from './authz.js';
import { listarAlumnosDeCurso, listarCursos } from './cursos.js';

export async function accesoAula(uid: number | undefined, cursoId: number, soloEdicion = false) {
  if (!uid) redirect(303, '/auth');
  if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, 'Curso inválido.');
  const edita = await puedeEvaluarCurso(uid, cursoId);
  const gabinete = !soloEdicion && await puedeVerEvidenciasDeGabinete(uid, cursoId);
  if (!edita && !gabinete) error(403, 'Sin permiso para evaluar en este curso.');
  const [cursos, matricula] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(cursoId)])
    .catch(() => error(503, 'No se pudo verificar la matrícula con Moodle. Volvé a intentar.'));
  const c = cursos.find(c => c.id === cursoId);
  if (!c) error(404, 'Curso no disponible.');
  const curso = { id: cursoId, nombre: (c.displayname || c.fullname).trim().slice(0, 200) };
  const alumnos = matricula.map(a => ({ id: a.id, nombre: a.fullname.trim().slice(0, 200) }));
  return { usuarioId: uid, curso, alumnos, edita, gabinete };
}

// Solo se usa el hecho de la ausencia o tardanza. No se envían motivos ni notas de Preceptoría.
export async function asistenciaCurso(cursoId: number, desde: string, hasta: string) {
  const datos = await db.select({
    fecha: sql<string>`date_format(${faltas.fecha}, '%Y-%m-%d')`, tipo: faltas.tipo, id: faltasAlumnos.alumnoMoodleId
  }).from(faltas).innerJoin(faltasAlumnos, eq(faltasAlumnos.faltaId, faltas.id))
    .where(and(eq(faltas.cursoMoodleId, cursoId), eq(faltas.visibilidad, 'publica'), inArray(faltas.tipo, ['ausente','retraso']),
      gte(faltas.fecha, desde), lte(faltas.fecha, hasta)));
  const ausentes = new Set<string>(), tarde = new Set<string>();
  for (const d of datos) (d.tipo === 'ausente' ? ausentes : tarde).add(d.fecha + '/' + d.id);
  return { ausentes, tarde };
}

export function leerFormulario(form: FormData, clave: string) {
  const valor = form.get(clave);
  if (typeof valor !== 'string' || valor.length > 120000) return null;
  try { return JSON.parse(valor) as unknown; } catch { return null; }
}

export function numeroFormulario(form: FormData, clave: string) {
  const valor = form.get(clave);
  return typeof valor === 'string' && /^\d{1,9}$/.test(valor) ? Number(valor) : -1;
}

export function conflicto(err: unknown) {
  const causa = (err as { cause?: unknown })?.cause ?? err;
  return ['ER_DUP_ENTRY', 'ER_LOCK_DEADLOCK'].includes(String((causa as { code?: string })?.code));
}
