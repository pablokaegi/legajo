import { z } from 'zod';

export const campos = ['conducta','tarea','participacion','celular','tarde','trabajo'] as const;
export type Campo = typeof campos[number];
const escala = z.number().int().min(1).max(5).nullable();
const fila = z.object({
  id: z.number().int().positive(), incluir: z.boolean(),
  conducta: escala, tarea: z.boolean().nullable(), participacion: escala,
  celular: z.number().int().min(0).max(3).nullable(), tarde: z.boolean().nullable(), trabajo: escala
}).strict();
export const esquemaPlan = z.object({
  activos: z.array(z.enum(campos)).min(1).max(campos.length),
  filas: z.array(fila).min(1).max(500)
}).strict();
export type Fila = z.infer<typeof fila>;
export type Plan = z.infer<typeof esquemaPlan>;
export type Presencia = { id: number; ausente: boolean; tarde: boolean };

export function validarPlan(plan: Plan, padron: Presencia[]) {
  const activos = new Set(plan.activos);
  const grupos = new Map(padron.map(a => [a.id, a]));
  if (activos.size !== plan.activos.length) return 'Hay criterios repetidos.';
  if (plan.filas.length !== grupos.size) return 'Cambió la matrícula. Revisá el curso antes de confirmar.';
  if (!plan.filas.some(f => f.incluir)) return 'Incluí al menos a un estudiante.';
  for (const f of plan.filas) {
    const a = grupos.get(f.id);
    if (!a || !grupos.delete(f.id)) return 'La nómina está duplicada o cambió la matrícula.';
    if (a.ausente && f.incluir) return 'Hay una ausencia registrada en Preceptoría. Actualizá la planilla.';
    if (f.incluir && a.tarde && activos.has('tarde') && f.tarde !== true)
      return 'Preceptoría registró una llegada tarde. Actualizá la planilla.';
    for (const c of campos) {
      if ((f[c] !== null) !== (f.incluir && activos.has(c))) return 'Revisá los criterios activos de cada fila.';
    }
  }
  return null;
}

export type Registro = {
  fecha: string; claseId: number | null; bloque?: number | null; tareaCompleta: boolean | null; participacion: number | null;
  actitud: number | null; celular: number | null; llegadaTarde: boolean | null; trabajoAulico: number | null;
};

export const criterioSchema = z.object({
  peso: z.number().int().min(0).max(100),
  puntuales: z.boolean(),
  items: z.array(z.number().int().positive()).max(500).refine(a => new Set(a).size === a.length),
  desde: z.string().date(), hasta: z.string().date()
}).strict().refine(c => c.desde <= c.hasta && c.desde.slice(0, 4) === c.hasta.slice(0, 4));
export type Criterio = z.infer<typeof criterioSchema>;
export function leerItems(raw: string | undefined): number[] {
  if (!raw) return [];
  try { return z.array(z.number().int().positive()).max(500).parse(JSON.parse(raw)); }
  catch { return []; }
}

export function estadoPromedio(registros: Registro[], notas: Record<number,number>, criterio: Criterio,
  vigentes: (number | null)[] = []) {
  const tomadas = registros.filter(r => r.fecha >= criterio.desde && r.fecha <= criterio.hasta &&
    (criterio.puntuales || r.claseId !== null));
  let hechas = 0, tareas = 0, participaciones = 0, puntos = 0;
  for (const r of tomadas) {
    if (r.tareaCompleta != null) { tareas++; if (r.tareaCompleta) hechas++; }
    if (r.participacion != null) { participaciones++; puntos += r.participacion; }
  }
  // Una evidencia de cualquiera de los dos criterios equivale a 5 puntos posibles.
  const obtenidos = hechas * 5 + puntos;
  const posibles = (tareas + participaciones) * 5;
  const procedimental = posibles === 0 ? null : 10 * obtenidos / posibles;
  const validas = [...criterio.items.map(id => notas[id]), ...vigentes]
    .filter((v): v is number => v != null && Number.isFinite(v) && v >= 0 && v <= 10);
  const sumativa = validas.length && validas.length === criterio.items.length + vigentes.length
    ? validas.reduce((s,n) => s+n, 0) / validas.length : null;
  const peso = criterio.peso;
  const final = (peso > 0 && procedimental === null) || (peso < 100 && sumativa === null)
    ? null : ((procedimental ?? 0) * peso + (sumativa ?? 0) * (100-peso)) / 100;
  return { procedimiento: procedimental, sumativa, final, obtenidos, posibles, hechas, tareas, participaciones, puntos,
    notasValidas: validas.length, tomadas };
}
