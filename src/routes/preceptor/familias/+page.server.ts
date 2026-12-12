import { error } from '@sveltejs/kit';
import { and, count, eq, gte, isNotNull, lte } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { amonestaciones, faltas, faltasAlumnos, reincorporaciones } from '$lib/server/db/schema.js';
import { fichaPreceptor } from '$lib/server/services/fichaPreceptor.js';
import { intervalo, paraFamilia } from '$lib/preceptoria/comunicacion.js';
import { hoyCordoba } from '../fecha.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  const ficha = await fichaPreceptor(locals.usuario?.usuarioId, url);
  const hoy = hoyCordoba();
  const hasta = hoy.slice(0, 7);
  const mes = url.searchParams.get('mes') ?? hasta;
  const fechas = intervalo(mes, hoy);
  if (!fechas) error(400, 'Revisá el mes del informe.');
  const { alumno, curso } = ficha;
  if (!curso || !alumno) return { ficha, mes, hasta, informe: null };
  const { inicio, fin } = fechas;
  const [dias, [total], aprobadas] = await Promise.all([
    db.select({ fecha: faltas.fecha, tipo: faltas.tipo, estado: faltas.estado, visibilidad: faltas.visibilidad })
      .from(faltas).innerJoin(faltasAlumnos, eq(faltasAlumnos.faltaId, faltas.id))
      .where(and(eq(faltasAlumnos.alumnoMoodleId, alumno.id), eq(faltas.cursoMoodleId, curso.id),
        eq(faltas.estado, 'confirmada'), eq(faltas.visibilidad, 'publica'), gte(faltas.fecha, inicio), lte(faltas.fecha, fin))),
    db.select({ n: count() }).from(amonestaciones).where(and(eq(amonestaciones.cursoMoodleId, curso.id),
      eq(amonestaciones.alumnoMoodleId, alumno.id), gte(amonestaciones.fecha, inicio), lte(amonestaciones.fecha, fin))),
    db.selectDistinct({ fecha: reincorporaciones.fechaReincorporacion }).from(reincorporaciones)
      .where(and(eq(reincorporaciones.cursoMoodleId, curso.id), eq(reincorporaciones.alumnoMoodleId, alumno.id),
        isNotNull(reincorporaciones.autorizadoPor), isNotNull(reincorporaciones.resolucion),
        gte(reincorporaciones.fechaReincorporacion, inicio), lte(reincorporaciones.fechaReincorporacion, fin)))
      .orderBy(reincorporaciones.fechaReincorporacion)
  ]);
  return { ficha, mes, hasta, informe: { ...fechas, curso: curso.nombre, asistencia: paraFamilia(dias),
    amonestaciones: total.n, reincorporaciones: aprobadas.map(r => r.fecha) } };
};
