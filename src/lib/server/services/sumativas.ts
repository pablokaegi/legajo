import { moodle } from '../moodle/client.js';
import { consultarSumativas, type Sumativas } from './sumativasDatos.js';

/**
 * El llamador valida rol, curso y matrícula activa. Solo indicar padronCompleto
 * cuando pide todas las filas del curso. En fichas y filtros se consulta cada ID.
 * Devuelve candidatos para que el docente elija las evaluaciones sumativas.
 */
export async function leerSumativas(
  cursoId: number,
  alumnosIds: number[],
  opciones: { padronCompleto?: boolean } = {}
): Promise<Sumativas> {
  return consultarSumativas(cursoId, alumnosIds, moodle, opciones.padronCompleto === true);
}
