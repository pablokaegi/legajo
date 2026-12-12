// Reglas compartidas por las páginas y las API de preceptoría. Un curso ausente
// indica un registro institucional histórico. Nunca equivale a todos los cursos.
export function dentroDelAlcance(alcance: number[] | null, curso: number | null | undefined) {
  return alcance === null || (curso != null && alcance.includes(curso));
}

export function idEscolar(valor: string | null) {
  if (valor === null || !/^[1-9]\d*$/.test(valor)) return null;
  const id = Number(valor);
  return Number.isSafeInteger(id) ? id : null;
}

export function faltaVinculable(
  falta: { cursoMoodleId: number; alumnos: { alumnoMoodleId: number }[]; fecha: string } | null,
  curso: number,
  alumnos: number[],
  fecha: string
) {
  if (!falta || !alumnos.length || falta.cursoMoodleId !== curso || falta.fecha > fecha) return false;
  const presentes = new Set(falta.alumnos.map(a => a.alumnoMoodleId));
  return alumnos.every(id => presentes.has(id));
}

export function enlaceDeRespaldo(url: string | null | undefined) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch {
    return false;
  }
}
