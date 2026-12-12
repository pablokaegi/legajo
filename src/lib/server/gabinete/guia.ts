// Catálogos de casos y recordatorios locales. Las estrategias y sus fuentes están en lib/gabinete.

export const ESTADOS_CASO = [
  { id: 'derivado', nombre: 'Derivado', desc: 'Llegó la derivación; falta la primera evaluación.' },
  { id: 'evaluacion', nombre: 'En evaluación', desc: 'Recolectando información (entrevistas, observación).' },
  { id: 'intervencion', nombre: 'En intervención', desc: 'Hay un plan de apoyo en marcha.' },
  { id: 'seguimiento', nombre: 'En seguimiento', desc: 'Mejoró; se monitorea con menor frecuencia.' },
  { id: 'cerrado', nombre: 'Cerrado', desc: 'Sin necesidad de apoyo adicional por ahora.' }
] as const;
export type EstadoCaso = (typeof ESTADOS_CASO)[number]['id'];
export const ESTADO_IDS = ESTADOS_CASO.map((e) => e.id) as string[];

export const TIPOS_INTERVENCION = [
  { id: 'entrevista_alumno', nombre: 'Entrevista con el alumno' },
  { id: 'entrevista_familia', nombre: 'Entrevista con la familia' },
  { id: 'reunion_docentes', nombre: 'Reunión con docentes / equipo' },
  { id: 'observacion_aula', nombre: 'Observación en el aula' },
  { id: 'plan_apoyo', nombre: 'Plan de apoyo (objetivos y acuerdos)' },
  { id: 'check_connect', nombre: 'Encuentro con referente' },
  { id: 'derivacion_externa', nombre: 'Derivación / articulación externa' },
  { id: 'derivacion', nombre: 'Derivación recibida' },
  { id: 'seguimiento', nombre: 'Revisión del caso' },
  { id: 'otro', nombre: 'Otro' }
] as const;
export const TIPO_IDS = TIPOS_INTERVENCION.map((t) => t.id) as string[];

/** Valores administrativos editables en cada caso. No son umbrales de eficacia. */
export const DIAS_REVISION: Record<number, number> = { 1: 56, 2: 28, 3: 14 };

const calendario = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit'
});

export function fechaMasDias(dias: number, desde = new Date()): string {
  const d = new Date(calendario.format(desde) + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
