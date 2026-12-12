import { error } from '@sveltejs/kit';
import { alcancePreceptoria, esPreceptorODirectivo } from './authz.js';
import { listarCursos, listarCursosPreceptoria, listarAlumnosDeCurso } from './cursos.js';
import { dentroDelAlcance, idEscolar } from './reglasPreceptoria.js';

// Las cargas de página pueden correr en paralelo con su layout y las acciones no lo ejecutan.
export async function exigirGestion(usuarioId: number) {
  if (!(await esPreceptorODirectivo(usuarioId))) {
    error(403, 'Esta sección es solo para preceptoría y dirección.');
  }
}

// Para actas con varios cursos y registros históricos sin curso en el enlace.
// Se conserva únicamente el nombre actual que devuelve la matrícula activa.
export async function verificarVinculados(usuarioId: number, ids: number[], cursoId?: number) {
  const pendientes = new Set(ids);
  if (!ids.length) return [];
  if (ids.length > 500 || ids.some(id => !Number.isSafeInteger(id) || id < 1)) error(400, 'Selección inválida.');
  const alcance = await alcancePreceptoria(usuarioId);
  const cursos = await listarCursos().catch(() => error(503, 'No se pudieron verificar los cursos en Moodle.'));
  const alumnos: { alumnoMoodleId: number; alumnoNombre: string }[] = [];
  for (const curso of cursos) {
    if ((cursoId !== undefined && curso.id !== cursoId) || (alcance && !alcance.includes(curso.id))) continue;
    const padron = await listarAlumnosDeCurso(curso.id).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
    for (const alumno of padron) {
      if (pendientes.delete(alumno.id)) {
        alumnos.push({ alumnoMoodleId: alumno.id, alumnoNombre: alumno.fullname.trim().slice(0, 200) });
      }
    }
    if (!pendientes.size) return alumnos;
  }
  error(403, 'Verificá la matrícula y el curso asignado a tu cuenta.');
}

export function parametroId(url: URL, parametro: string) {
  if (!url.searchParams.has(parametro)) return undefined;
  const id = idEscolar(url.searchParams.get(parametro));
  if (id === null) error(400, 'Identificador inválido.');
  return id;
}

export function paginaEscolar(url: URL) {
  const page = parametroId(url, 'page') ?? 1;
  if (page > 1_000_000) error(400, 'Página inválida.');
  return page;
}

export async function cursosGestion(usuarioId: number) {
  await exigirGestion(usuarioId);
  const alcance = await alcancePreceptoria(usuarioId);
  const cursos = await listarCursosPreceptoria().catch(() => error(503, 'No se pudieron consultar los cursos en Moodle.'));
  return {
    institucional: alcance === null,
    cursos: cursos.filter(c => dentroDelAlcance(alcance, c.id))
      .map(({ id, fullname, displayname, shortname }) => ({ id, fullname, displayname, shortname }))
  };
}

// Los accesos desde la ficha o la lista no reciben nombres confiables por URL.
export async function preseleccionGestion(usuarioId: number, url: URL) {
  const { cursos } = await cursosGestion(usuarioId);
  const cursoId = parametroId(url, 'cursoId');
  if (!cursoId) return { cursos, preselect: null };
  const curso = cursos.find(c => c.id === cursoId);
  if (!curso) error(403, 'Elegí un curso asignado a tu rol de preceptoría.');
  const raw = url.searchParams.get('alumnos') ?? url.searchParams.get('alumnoId');
  if (!raw) return { cursos, preselect: null };
  const ids = raw.split(',').map(id => idEscolar(id) ?? 0);
  const alumnos = await verificarVinculados(usuarioId, ids, cursoId);
  return {
    cursos,
    preselect: {
      cursoId, cursoNombre: curso.displayname || curso.fullname,
      alumnos: alumnos.map(a => ({ id: a.alumnoMoodleId, fullname: a.alumnoNombre }))
    }
  };
}

// Para listados acotados no mostrar datos de quien ya no integra la matrícula.
// Los registros históricos permanecen disponibles para la gestión institucional.
export async function padronesDeGestion(cursos: (number | null)[]) {
  const ids = [...new Set(cursos.filter((c): c is number => c !== null))];
  const padrones = new Map<number, Map<number, string>>();
  if (!ids.length) return padrones;
  const activos = new Set((await listarCursos().catch(() => error(503, 'No se pudieron verificar los cursos en Moodle.'))).map(c => c.id));
  for (let i = 0; i < ids.length; i += 4) {
    await Promise.all(ids.slice(i, i + 4).map(async id => {
      if (!activos.has(id)) return;
      const alumnos = await listarAlumnosDeCurso(id).catch(() => error(503, 'No se pudo verificar la matrícula en Moodle.'));
      padrones.set(id, new Map(alumnos.map(a => [a.id, a.fullname.trim()])));
    }));
  }
  return padrones;
}

export async function registrosEnMatricula<T extends { cursoMoodleId: number | null; alumnoMoodleId: number; alumnoNombre: string }>(
  registros: T[], alcance: number[] | null
): Promise<T[]> {
  if (!alcance) return registros;
  const filas = registros.filter(r => dentroDelAlcance(alcance, r.cursoMoodleId));
  const padrones = await padronesDeGestion(filas.map(r => r.cursoMoodleId));
  return filas.flatMap(r => {
    const alumnoNombre = r.cursoMoodleId && padrones.get(r.cursoMoodleId)?.get(r.alumnoMoodleId);
    return alumnoNombre ? [{ ...r, alumnoNombre }] : [];
  });
}
