import type { MoodleGradeItem } from './types.js';

export type MoodleGradeItemRest = Omit<MoodleGradeItem, 'graderaw' | 'gradepercent' | 'gradeformatted' | 'feedback'> & {
  graderaw?: number | null;
  gradepercent?: number | null;
  gradeformatted?: string;
  feedback?: string | null;
};

export function normalizarItemCalificacion(item: MoodleGradeItemRest): MoodleGradeItem {
  const nota = typeof item.graderaw === 'number' && Number.isFinite(item.graderaw)
    ? item.graderaw
    : null;
  // Moodle 5.1 ofrece nota y rango numéricos. El porcentaje formateado puede
  // incluir el separador decimal del idioma del usuario y no sirve como dato.
  const rango = item.grademax - item.grademin;
  const porcentaje = nota !== null && !item.scaleid && Number.isFinite(rango) && rango > 0
    ? ((nota - item.grademin) * 100) / rango
    : null;

  return {
    id: item.id,
    itemname: item.itemname,
    itemtype: item.itemtype,
    itemmodule: item.itemmodule,
    iteminstance: item.iteminstance,
    itemnumber: item.itemnumber,
    idnumber: typeof item.idnumber === 'string' ? item.idnumber.trim() || null : null,
    scaleid: item.scaleid ?? null,
    outcomeid: item.outcomeid ?? null,
    status: typeof item.status === 'string' ? item.status.trim().toLowerCase() : null,
    gradedategraded: item.gradedategraded && Number.isSafeInteger(item.gradedategraded) &&
      item.gradedategraded > 0 && Number.isFinite(new Date(item.gradedategraded * 1000).getTime())
      ? item.gradedategraded : null,
    gradeishidden: !!item.gradeishidden,
    gradehiddenbydate: !!item.gradehiddenbydate,
    gradeneedsupdate: !!item.gradeneedsupdate,
    grademin: item.grademin,
    grademax: item.grademax,
    graderaw: nota,
    gradepercent: nota !== null && !item.scaleid && typeof item.gradepercent === 'number' && Number.isFinite(item.gradepercent)
      ? item.gradepercent
      : porcentaje,
    gradeformatted: item.gradeformatted ?? '',
    feedback: item.feedback ?? null
  };
}
