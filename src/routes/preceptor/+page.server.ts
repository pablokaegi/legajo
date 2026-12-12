import { error, redirect } from '@sveltejs/kit';
import { and, eq, gte, inArray, lte, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { faltas, faltasAlumnos } from '$lib/server/db/schema.js';
import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { alcancePreceptoria } from '$lib/server/services/authz.js';
import { listarCursosPreceptoria, listarAlumnosDeCurso } from '$lib/server/services/cursos.js';
import { hoyCordoba } from './fecha.js';
import { intervalo } from '$lib/preceptoria/comunicacion.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  const usuarioId = locals.usuario.usuarioId;
  await exigirGestion(usuarioId);
  const alcance = await alcancePreceptoria(usuarioId);
  const disponibles = await listarCursosPreceptoria().catch(() => null);
  const cursos = (disponibles ?? []).filter(c => !alcance || alcance.includes(c.id))
    .map(c => ({ id: c.id, nombre: c.displayname || c.fullname }));
  const curso = url.searchParams.has('curso')
    ? cursos.find(c => c.id === Number(url.searchParams.get('curso')))
    : cursos[0];
  if (disponibles && url.searchParams.has('curso') && !curso) error(403, 'Curso no disponible para preceptoría.');
  const hoy = hoyCordoba();
  const mes = url.searchParams.get('mes') ?? hoy.slice(0, 7);
  const periodo = intervalo(mes, hoy);
  if (!periodo) error(400, 'Mes inválido.');
  const { inicio, fin } = periodo;
  const padron = curso ? await listarAlumnosDeCurso(curso.id).catch(() => null) : [];
  const filas = curso && padron?.length ? await db.select({
    id: faltasAlumnos.alumnoMoodleId,
    tipo: faltas.tipo,
    dias: sql<number>`count(distinct ${faltas.fecha})`.mapWith(Number)
  }).from(faltas).innerJoin(faltasAlumnos, eq(faltas.id, faltasAlumnos.faltaId))
    .where(and(eq(faltas.cursoMoodleId, curso.id), gte(faltas.fecha, inicio), lte(faltas.fecha, fin),
      inArray(faltasAlumnos.alumnoMoodleId, padron.map(a => a.id))))
    .groupBy(faltasAlumnos.alumnoMoodleId, faltas.tipo) : [];
  const dias = new Map(filas.map(f => [f.id + '-' + f.tipo, f.dias]));
  const alumnos = (padron ?? []).map(a => ({
    id: a.id, nombre: a.fullname, ausencias: dias.get(a.id + '-ausente') ?? 0,
    retrasos: dias.get(a.id + '-retraso') ?? 0, salidas: dias.get(a.id + '-salida_anticipada') ?? 0
  }));
  return { cursos, curso, alumnos, mes, hoy, sinLectura: !disponibles || !padron };
};
