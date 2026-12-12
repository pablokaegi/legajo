import { createHash } from 'node:crypto';

export const partes = ['personal', 'estudiante', 'responsable'] as const;
export type Parte = typeof partes[number];
type Asiento = {
  id: number; cursoMoodleId: number | null; alumnoMoodleId: number; fecha: string; preceptorId: number;
  motivo: string; gravedad: string; accionesSugeridas: string | null;
};

export function huellaAsiento(a: Asiento) {
  return createHash('sha256').update(JSON.stringify([
    'libro.v1', a.id, a.cursoMoodleId, a.alumnoMoodleId, a.fecha, a.preceptorId,
    a.motivo, a.gravedad, a.accionesSugeridas
  ])).digest('hex');
}

export function validarFirma(datos: FormData, actual: string, existentes: { parte: string; huella: string }[]) {
  const parte = String(datos.get('parte'));
  const folio = String(datos.get('folio') ?? '').trim();
  if (!partes.some(p => p === parte) || datos.get('conforme') !== 'si')
    return { error: 'Elegí la firma y confirmá la constancia.' } as const;
  if (datos.get('huella') !== actual || existentes.some(f => f.huella !== actual))
    return { error: 'Cambió el asiento. Revisalo con Dirección antes de continuar.' } as const;
  if (existentes.some(f => f.parte === parte))
    return { error: 'La firma ya está registrada.' } as const;
  if (parte !== 'personal') {
    if (!existentes.some(f => f.parte === 'personal')) return { error: 'Primero debe firmar el personal.' } as const;
    if (!/^[\p{L}0-9 .\-/#]{1,60}$/u.test(folio) || !/[0-9]/.test(folio))
      return { error: 'Indicá tomo o folio con su número. Evitá nombres, documentos y teléfonos.' } as const;
  }
  return { parte: parte as Parte, folio: parte === 'personal' ? null : folio } as const;
}
