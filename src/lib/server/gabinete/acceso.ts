import { redirect, error } from '@sveltejs/kit';
import { and, eq, inArray, or, sql } from 'drizzle-orm';
import { gabineteCasos } from '../db/schema.js';
import { alcanceGabinete, esGabineteOAdmin, puedeVerEvidenciasDeGabinete } from '../services/authz.js';
import { listarAlumnosDeCurso, listarCursos } from '../services/cursos.js';

// Las actions no corren el layout: cada load y cada action del gabinete pasa por acá.
export async function exigirGabinete(usuario: App.Locals['usuario']): Promise<number> {
  if (!usuario) throw redirect(303, '/auth');
  if (!(await esGabineteOAdmin(usuario.usuarioId)))
    error(403, 'El gabinete psicopedagógico es de acceso reservado.');
  return usuario.usuarioId;
}

type Padron = { id: number; nombre: string; alumnos: { id: number; nombre: string }[] };
export type AmbitoCasos = Padron[] | null;

async function padrones(ids: number[] | null): Promise<Padron[]> {
  const cursos = (await listarCursos(true).catch(() => error(503, 'No se pudo consultar el catálogo de Moodle.')))
    .filter(c => ids === null || ids.includes(c.id));
  const resultado: Padron[] = [];
  for (let i = 0; i < cursos.length; i += 4) {
    resultado.push(...await Promise.all(cursos.slice(i, i + 4).map(async c => {
      const alumnos = await listarAlumnosDeCurso(c.id).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
      return { id: c.id, nombre: c.displayname || c.fullname, alumnos: alumnos.map(a => ({ id: a.id, nombre: a.fullname })) };
    })));
  }
  return resultado;
}

export async function ambitoCasos(usuarioId: number): Promise<AmbitoCasos> {
  const ids = await alcanceGabinete(usuarioId);
  return ids === null ? null : padrones(ids);
}

export async function cursoGabinete(usuarioId: number, id: number) {
  if (!(await puedeVerEvidenciasDeGabinete(usuarioId, id))) error(403, 'Curso fuera del alcance de tu gabinete.');
  const [curso] = await padrones([id]);
  if (!curso) error(404, 'Curso no disponible.');
  return curso;
}

export async function matriculasGabinete(usuarioId: number, alumnoId: number) {
  const ids = await alcanceGabinete(usuarioId);
  const cursos = (await padrones(ids)).filter(c => c.alumnos.some(a => a.id === alumnoId));
  if (!cursos.length) error(403, 'El estudiante no figura en el padrón activo de tu gabinete.');
  const nombre = cursos[0].alumnos.find(a => a.id === alumnoId)!.nombre;
  return { cursos, nombre, ambito: ids === null ? null : cursos };
}

// Conservar los pares curso/alumno. Un alumno activo en A no habilita sus casos de B.
export function filtroCasos(ambito: AmbitoCasos) {
  if (ambito === null) return undefined;
  const reglas = ambito.filter(c => c.alumnos.length > 0).map(c => and(
    eq(gabineteCasos.cursoMoodleId, c.id), inArray(gabineteCasos.alumnoMoodleId, c.alumnos.map(a => a.id))
  ));
  return reglas.length ? or(...reglas) : sql`1 = 0`;
}
