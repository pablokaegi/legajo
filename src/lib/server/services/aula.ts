import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { aulaPlanos as p, agrupamientoSesiones as s, agrupamientoVotos as v } from '../db/schema.js';
import { divisionDe, divisiones, type Division } from '../agrupamientos/divisiones.js';
import { hoyDeClase } from '../../informes/fecha.js';
import type { AlumnoRef, VotoParsed } from '../agrupamientos/tipos.js';

export type Asiento = AlumnoRef | null;
export type Banco = Asiento[];

// El plano solo fija posiciones. Los nombres autorizados provienen del curso
// consultado en Moodle, incluso cuando el plano es común a varias materias.
export function parseBancos(raw: string, padron: AlumnoRef[]): Banco[] {
  try {
    const lista: unknown = JSON.parse(raw);
    if (!Array.isArray(lista)) return [];
    const actuales = new Map(padron.map(({ id, nombre }) => [id, { id, nombre }]));
    const bancos: Banco[] = [];
    for (const banco of lista) {
      if (!Array.isArray(banco) || !banco.length || banco.length > 2) return [];
      bancos.push(banco.map((a: unknown) => {
        if (!a || typeof a !== 'object' || !('id' in a)) return null;
        if (typeof a.id !== 'number' && typeof a.id !== 'string') return null;
        const id = Number(a.id);
        const alumno = actuales.get(id);
        actuales.delete(id);
        return alumno ?? null;
      }));
    }
    return bancos;
  } catch {
    return [];
  }
}

// Tanto una recuperación del histórico como un plano nuevo deben estar
// publicados como bancos y tener una sesión activa del mismo curso base.
async function vigentes(bases: number[]) {
  const hoy = hoyDeClase();
  return db.select({
    cursoMoodleId: p.cursoMoodleId, columnas: p.columnas, bancosJson: p.bancosJson,
    sesionId: s.id, divisionId: s.divisionId, fecha: sql<string>`date_format(${s.fecha}, '%Y-%m-%d')`,
    hasta: s.hasta
  }).from(p)
    .innerJoin(s, and(eq(p.sesionId, s.id), eq(s.cursoMoodleId, p.cursoMoodleId)))
    .where(and(inArray(p.cursoMoodleId, bases), eq(p.vigente, true), eq(p.origen, 'votacion'),
      eq(s.tipo, 'bancos'), eq(s.estado, 'cerrada'), isNotNull(s.grupoId),
      eq(s.finalizado, false), lte(s.fecha, hoy), gte(s.hasta, hoy)))
    .orderBy(desc(s.fecha), desc(p.createdAt), desc(p.id));
}

type Plano = Awaited<ReturnType<typeof vigentes>>[number];

function buscar(planos: Plano[], division: Division) {
  return planos.find(p => p.cursoMoodleId === division.cursoBaseId && p.divisionId === division.id) ?? null;
}

export async function aulaDe(materia: number) {
  const division = await divisionDe(materia);
  const plano = division ? buscar(await vigentes([division.cursoBaseId]), division) : null;
  return { division, plano };
}

export async function planoVigente(materia: number) {
  return (await aulaDe(materia)).plano;
}

export async function votacionDeBancos(division: Division) {
  const hoy = hoyDeClase();
  const [sesion] = await db.select().from(s).where(and(
    eq(s.tipo, 'bancos'), eq(s.divisionId, division.id), eq(s.cursoMoodleId, division.cursoBaseId),
    eq(s.estado, 'abierta'), eq(s.finalizado, false), lte(s.fecha, hoy), gte(s.hasta, hoy)
  )).limit(1);
  return sesion ?? null;
}

// Un sorteo rápido no necesita leer nombres, puntajes ni votos de otras materias.
export async function restriccionesDeTrabajo(cursoId: number, uid: number, verTodas: boolean): Promise<VotoParsed[]> {
  const hoy = hoyDeClase();
  const filas = await db.select({ votanteMoodleId: v.votanteMoodleId, bloqueadoMoodleId: v.bloqueadoMoodleId })
    .from(s).innerJoin(v, eq(s.id, v.sesionId))
    .where(and(eq(s.cursoMoodleId, cursoId), eq(s.tipo, 'trabajo'), eq(s.finalizado, false),
      lte(s.fecha, hoy), gte(s.hasta, hoy), isNotNull(v.bloqueadoMoodleId),
      verTodas ? undefined : eq(s.createdBy, uid)));
  return filas.map(f => ({ ...f, votanteNombre: '', bloqueadoNombre: null, calificaciones: [] }));
}

type Curso = { id: number; nombre?: string; alumnos: AlumnoRef[] };

/** La ficha de gabinete recibe solo materias permitidas con matrícula verificada. */
export async function companerosDeBanco(alumnoMoodleId: number, cursos: Curso[]) {
  if (!cursos.length) return null;
  const porMateria = new Map<number, Division>();
  for (const d of await divisiones()) for (const id of d.materias) porMateria.set(id, d);
  const bases = new Set(cursos.flatMap(c => {
    const division = porMateria.get(c.id);
    return division ? [division.cursoBaseId] : [];
  }));
  if (!bases.size) return null;
  const planos = await vigentes([...bases]);
  for (const curso of cursos) {
    const division = porMateria.get(curso.id);
    if (!division) continue;
    const p = buscar(planos, division);
    if (!p) continue;
    const bancos = parseBancos(p.bancosJson, curso.alumnos);
    const i = bancos.findIndex(b => b.some(a => a?.id === alumnoMoodleId));
    if (i < 0) continue;
    return {
      cursoNombre: curso.nombre ?? division.nombre,
      cursoMoodleId: curso.id,
      banco: i + 1,
      companeros: bancos[i].filter((a): a is AlumnoRef => a !== null && a.id !== alumnoMoodleId)
    };
  }
  return null;
}
