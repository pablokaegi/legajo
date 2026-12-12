import { error } from '@sveltejs/kit';
import type { MoodleCourse, MoodleGradeItem, MoodleUser, MoodleUserGrades } from '../moodle/types.js';

type Curso = { id: number; nombre: string };
type Fuentes = {
  esGabineteOAdmin(usuario: number): Promise<boolean>;
  puedeVerEvidenciasDeGabinete(usuario: number, curso: number): Promise<boolean>;
  listarCursos(): Promise<(Pick<MoodleCourse, 'id' | 'fullname' | 'displayname'> & { visible?: number })[]>;
  listarAlumnosDeCurso(curso: number): Promise<Pick<MoodleUser, 'id' | 'fullname'>[]>;
  getGradeItems(curso: number, alumno: number): Promise<Pick<MoodleUserGrades, 'userid' | 'gradeitems'>>;
};

const esId = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n > 0;

async function porLotes<T>(cursos: Curso[], leer: (curso: Curso) => Promise<T>) {
  const filas: T[] = [];
  for (let inicio = 0; inicio < cursos.length; inicio += 4) {
    filas.push(...await Promise.all(cursos.slice(inicio, inicio + 4).map(leer)));
  }
  return filas;
}

function actividades(curso: Curso, items: MoodleGradeItem[]) {
  const vistos = new Set<number>();
  return items.flatMap(item => {
    // Sólo evidencias individuales. Moodle también devuelve totales de categorías y del curso.
    if (!esId(item.id) || vistos.has(item.id) || !['mod', 'manual'].includes(item.itemtype) ||
      item.gradeishidden || item.gradehiddenbydate || !Number.isFinite(item.grademin) ||
      !Number.isFinite(item.grademax) || item.grademax <= item.grademin) return [];
    vistos.add(item.id);
    const nota = !item.gradeneedsupdate && Number.isFinite(item.graderaw) ? item.graderaw : null;
    const fecha = item.gradedategraded;
    return [{
      id: item.id, cursoId: curso.id, curso: curso.nombre, nombre: item.itemname?.trim() || 'Actividad',
      modulo: item.itemmodule || null, instancia: esId(item.iteminstance) ? item.iteminstance : null,
      idnumber: item.idnumber?.trim() || null,
      fecha: nota !== null && esId(fecha) && Number.isFinite(new Date(fecha * 1000).getTime()) ? fecha : null,
      nota, minimo: item.grademin, maximo: item.grademax,
      escala: nota !== null && item.scaleid ? item.gradeformatted.trim() || 'Escala sin etiqueta' : null
    }];
  });
}

export async function consultarTrayectoria(usuarioId: number, alumnoId: number | null, fuentes: Fuentes) {
  if (!esId(usuarioId) || !(await fuentes.esGabineteOAdmin(usuarioId))) {
    error(403, 'La trayectoria es de acceso reservado al gabinete y administración.');
  }
  if (alumnoId !== null && !esId(alumnoId)) error(400, 'Elegí un estudiante válido.');

  const catalogo = await fuentes.listarCursos().catch(() => error(503, 'No se pudieron consultar los cursos de Moodle.'));
  const cursos = new Map<number, Curso>();
  for (const c of catalogo) {
    // Moodle omite «visible» si el servicio de lectura no administra el curso.
    if (!esId(c.id) || c.id === 1 || c.visible === 0 || cursos.has(c.id)) continue;
    cursos.set(c.id, { id: c.id, nombre: c.displayname || c.fullname });
  }

  // Evitar los permisos generales de cursos, que también incluyen perfiles sin acceso al gabinete.
  const padrones = await porLotes([...cursos.values()], async curso => {
    if (!(await fuentes.puedeVerEvidenciasDeGabinete(usuarioId, curso.id))) return null;
    const alumnos = await fuentes.listarAlumnosDeCurso(curso.id).catch(() => null);
    return { curso, alumnos };
  });
  const matriculados = new Map<number, { id: number; nombre: string }>();
  let padronesSinLeer = 0;
  for (const padron of padrones) {
    if (!padron) continue;
    if (!padron.alumnos) {
      padronesSinLeer++;
      continue;
    }
    for (const a of padron.alumnos) {
      if (esId(a.id) && !matriculados.has(a.id)) matriculados.set(a.id, { id: a.id, nombre: a.fullname });
    }
  }
  const alumnos = [...matriculados.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-AR') || a.id - b.id);
  const alumno = (alumnoId === null ? alumnos[0] : matriculados.get(alumnoId)) ?? null;
  if (!alumno && padronesSinLeer) error(503, 'No se pudo verificar la matrícula en Moodle. Volvé a intentar.');
  if (!alumno && alumnoId !== null) error(403, 'El estudiante no figura en los cursos habilitados para tu gabinete.');

  // Solo se consultan notas del alumno seleccionado en los cursos que acreditaron su matrícula.
  const inscriptos = padrones.flatMap(p => alumno && p?.alumnos?.some(a => a.id === alumno.id) ? [p.curso] : []);
  const informes = alumno ? await porLotes(inscriptos, async curso => {
    try {
      const informe = await fuentes.getGradeItems(curso.id, alumno.id);
      if (informe.userid !== alumno.id) throw new Error('Informe ajeno al estudiante.');
      return { materia: { ...curso, errorLectura: false }, items: actividades(curso, informe.gradeitems) };
    } catch {
      return { materia: { ...curso, errorLectura: true }, items: [] };
    }
  }) : [];
  const materias = informes.map(i => i.materia);
  const evaluaciones = informes.flatMap(i => i.items)
    .sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0) || a.cursoId - b.cursoId || a.id - b.id);
  return { alumnos, alumno, materias, evaluaciones, padronesSinLeer };
}
