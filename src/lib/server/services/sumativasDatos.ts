import type { IMoodleAdapter, MoodleGradeItem, MoodleUserGrades } from '../moodle/types.js';

export interface Sumativas {
  items: { id: number; nombre: string }[];
  porAlumno: Record<number, Record<number, number>>;
  sinLectura: number[];
  // Copias publicadas por Legajo. Se leen para verificar el envío y nunca como otra actividad.
  replicas?: Record<number, string>;
}

type Fuente = Pick<IMoodleAdapter, 'getGradeItems' | 'getGradeItemsForCourse'>;
const CONCURRENCIA = 4;

// gradereport_user_get_grade_items de Moodle 5.1 da el ID del ítem del
// calificador, la nota cruda y su rango. status es opcional y depende de que
// Moodle informe los pesos de agregación. El servicio no expone un indicador
// independiente de exclusión, por lo que solo se detectan las que comunica.
// https://github.com/moodle/moodle/blob/MOODLE_501_STABLE/public/grade/report/user/classes/report/user.php#L580-L620
function notaSobreDiez(item: MoodleGradeItem): number | null {
  const { graderaw: nota, grademin: min, grademax: max } = item;
  if ((item.itemtype !== 'mod' && item.itemtype !== 'manual') ||
      !Number.isSafeInteger(item.id) || item.id <= 0 ||
      item.scaleid || item.outcomeid || item.gradeishidden || item.gradehiddenbydate || item.gradeneedsupdate ||
      item.status === 'excluded' || item.status === 'dropped' || item.status === 'novalue' ||
      /^ALERE-OBJ(?:-|$)/i.test(item.idnumber ?? '') ||
      nota === null || !Number.isFinite(nota) || !Number.isFinite(min) || !Number.isFinite(max) ||
      max <= min || nota < min || nota > max) return null;

  const normalizada = ((nota - min) / (max - min)) * 10;
  return Number.isFinite(normalizada) ? normalizada : null;
}

export async function consultarSumativas(
  cursoId: number,
  alumnosIds: number[],
  fuente: Fuente,
  padronCompleto = false
): Promise<Sumativas> {
  if (![cursoId, ...alumnosIds].every(id => Number.isSafeInteger(id) && id > 0)) {
    throw new Error('Identificador de curso o estudiante inválido.');
  }
  const alumnos = [...new Set(alumnosIds)];
  const informes = new Map<number, MoodleUserGrades>();
  if (padronCompleto && alumnos.length > 1 && fuente.getGradeItemsForCourse) {
    try {
      const lote = await fuente.getGradeItemsForCourse(cursoId, alumnos);
      for (const informe of lote) informes.set(informe.userid, informe);
    } catch {
      // Puede faltar permiso para ver el informe completo. Reintentar por ID.
    }
  }

  const pendientes = alumnos.filter(id => !informes.has(id));
  for (let i = 0; i < pendientes.length; i += CONCURRENCIA) {
    await Promise.all(pendientes.slice(i, i + CONCURRENCIA).map(async id => {
      try {
        const informe = await fuente.getGradeItems(cursoId, id);
        if (informe.userid === id) informes.set(id, informe);
      } catch {
        // Un fallo no equivale a un informe válido sin evaluaciones.
      }
    }));
  }

  const catalogo = new Map<number, string>();
  const replicas: Record<number,string> = {};
  const porAlumno: Sumativas['porAlumno'] = {};
  const sinLectura: number[] = [];
  for (const id of alumnos) {
    const informe = informes.get(id);
    if (!informe) {
      sinLectura.push(id);
      continue;
    }
    const notas: Record<number, number> = {};
    for (const item of informe.gradeitems) {
      const nota = notaSobreDiez(item);
      const nombre = typeof item.itemname === 'string' ? item.itemname.trim() : '';
      if (nota === null || !nombre || notas[item.id] !== undefined) continue;
      if (/^ALERE-SUM-/i.test(item.idnumber ?? '') || /^Alere · (Oral|Evaluación) · .+ · \d{4} #\d+$/u.test(nombre))
        replicas[item.id] = item.idnumber || nombre;
      else catalogo.set(item.id, nombre);
      notas[item.id] = nota;
    }
    porAlumno[id] = notas;
  }
  const items = [...catalogo].filter(([id]) => !replicas[id]).map(([id, nombre]) => ({ id, nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.id - b.id);
  return { items, porAlumno, sinLectura, ...(Object.keys(replicas).length ? { replicas } : {}) };
}
