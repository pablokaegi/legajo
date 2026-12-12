import { CATEGORIA_POR_ID, esUrgente } from '../gabinete/categorias.js';
import { priorizarProteccion } from '../gabinete/rutas.js';

export function requiereCircuitoInstitucional(raw: string | null) {
  // Un registro sin categorización es distinto de datos dañados o desconocidos.
  if (raw === null) return false;
  try {
    const ids: unknown = JSON.parse(raw);
    if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string' || !CATEGORIA_POR_ID.has(id))) return true;
    return priorizarProteccion(ids, esUrgente(ids));
  } catch {
    return true;
  }
}
