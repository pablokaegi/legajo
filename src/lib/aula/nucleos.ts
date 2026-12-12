import { z } from 'zod';

const parcial = z.number().int().min(1).max(10).nullable();
const fila = z.object({
  id: z.number().int().positive(), inicial: parcial, r1: parcial, r2: parcial, coloquio: parcial,
  febrero: parcial, ausente: z.boolean(), origen:z.number().min(0).max(10).nullable().optional()
}).strict();

export const esquemaNucleo = z.object({
  id: z.number().int().nonnegative(), revision: z.number().int().nonnegative(),
  docente: z.number().int().positive(), anio: z.number().int().min(2000).max(9999),
  tipo: z.enum(['oral','evaluacion','moodle']),
  nucleo: z.string().trim().min(2).max(90).regex(/^[^<>\p{Cc}]+$/u).transform(s => s.replace(/\s+/gu, ' ')),
  etapa: z.union([z.literal(1),z.literal(2)]), fecha: z.string().date(),
  itemId: z.number().int().positive().nullable(), enviar: z.boolean(), confirmaColoquio: z.boolean(),
  filas: z.array(fila).min(1).max(500)
}).strict().refine(d => d.fecha.startsWith(d.anio + '-') && (d.tipo === 'moodle' ? !!d.itemId && !d.enviar : !d.itemId));
export type DatosNucleo = z.infer<typeof esquemaNucleo>;
export type Notas = Omit<z.infer<typeof fila>, 'id'|'origen'>;
export type FilaNucleo = Notas & {
  origen: number | null; vigente: number | null; estado: string; sync: string; bloqueada?: boolean;
};
export type Columna = {
  id: number; tipo: DatosNucleo['tipo']; nucleo: string; etapa: number; fecha: string; revision: number;
  itemId: number | null; filas: Record<number, FilaNucleo>;
};

export const instancias = ['inicial','r1','r2','coloquio','febrero'] as const;
// Circular de inicio 2026, punto 18. Evita adelantar el turno. El colegio confirma el día efectivo.
export const inicioDiciembre = (anio: number) => anio === 2026 ? '2026-12-14' : anio + '-12-01';
export const vacia: Notas = { inicial:null, r1:null, r2:null, coloquio:null, febrero:null, ausente:false };
export function validarNotas(f: Notas): string | null {
  if (instancias.some(k => f[k] !== null && (!Number.isInteger(f[k]) || f[k]! < 1 || f[k]! > 10)))
    return 'Las notas parciales deben ser números enteros del 1 al 10.';
  if (f.ausente && f.inicial !== null) return 'Una inasistencia no se califica.';
  if (f.r1 !== null && (f.inicial === null || f.inicial >= 7))
    return 'El primer recuperatorio requiere un núcleo pendiente.';
  if (f.r2 !== null && (f.r1 === null || f.r1 >= 7))
    return 'El segundo recuperatorio requiere un primer recuperatorio pendiente.';
  if ((f.coloquio !== null || f.febrero !== null) && (f.r1 === null || (f.r2 ?? f.r1) >= 7))
    return 'El coloquio corresponde solo a aprendizajes pendientes al cerrar la recuperación.';
  if (f.febrero !== null && f.coloquio !== null && f.coloquio >= 7)
    return 'El núcleo ya se resolvió en diciembre.';
  return null;
}

export function validarCambio(antes: Notas, despues: Notas, confirma: boolean): string | null {
  const error = validarNotas(despues);
  if (error) return error;
  if (instancias.some(k => antes[k] !== null && despues[k] === null)) return 'Se debe conservar el historial de notas.';
  if ((antes.coloquio !== null || antes.febrero !== null) && antes.r2 === null && despues.r2 !== null)
    return 'La recuperación ya se cerró para este núcleo.';
  if (antes.febrero !== null && antes.coloquio === null && despues.coloquio !== null)
    return 'Ya se registró el coloquio de febrero.';
  if (!confirma && (antes.coloquio !== despues.coloquio || antes.febrero !== despues.febrero))
    return 'Confirmá el cierre de la recuperación y el turno de coloquio.';
  return null;
}

export function estadoNucleo(f: Notas) {
  const vigente = f.febrero ?? f.coloquio ?? f.r2 ?? f.r1 ?? f.inicial;
  const estado = vigente === null ? (f.ausente ? 'Ausente · sin nota' : 'Sin nota')
    : vigente >= 7 ? 'Logrado'
    : f.febrero !== null ? 'Pendiente · revisar con dirección'
    : f.coloquio !== null ? 'Pendiente · febrero'
    : f.r2 !== null ? 'Pendiente · coloquio'
    : f.r1 !== null ? 'Pendiente · hasta un recuperatorio más'
    : 'Pendiente · recuperar';
  return { vigente, estado };
}

// La referencia anual exige las dos etapas. Nunca compensa un núcleo pendiente ni decide promociones.
export function referenciaAnual(columnas: Columna[], id: number) {
  const pendientes: string[] = [], sinNota: string[] = [];
  let total = 0;
  for (const c of columnas) {
    const nota = c.filas[id]?.vigente;
    if (nota == null) sinNota.push(c.nucleo);
    else if (nota < 7) pendientes.push(c.nucleo);
    else total += nota;
  }
  const ambas = new Set(columnas.map(c => c.etapa)).size === 2;
  const valor = !ambas || pendientes.length || sinNota.length ? null : Math.ceil(total * 2 / columnas.length) / 2;
  return { valor, pendientes, sinNota, ambas };
}

export function notaDeOrigen(n: number | null) {
  return n !== null && Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
}

export function mismoPadron(ids: number[], filas: {id:number}[]) {
  const unicos = new Set(ids);
  return ids.length === filas.length && unicos.size === filas.length && filas.every(f => unicos.delete(f.id));
}
