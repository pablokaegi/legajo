import { aplicar, ErrorScrum, nuevoEquipo, type EquipoScrum } from './scrum.js';

/** La misma consigna se puede iniciar en varios equipos. Cada equipo guarda sus
 * propios roles, tareas y responsables, siempre desde el padrón de la sesión. */
export function prepararInicio(
  fd: FormData, numero: number, ids: number[], seleccionado: boolean, hoy: string,
  limites: { desde: string; hasta: string }, actual: EquipoScrum
): EquipoScrum {
  const inicio = new FormData();
  fd.forEach((valor, clave) => {
    if (inicio.has(clave) || typeof valor !== 'string')
      throw new ErrorScrum('Hay campos repetidos o inválidos. Recargá el tablero.');
    inicio.append(clave, valor);
  });

  const todos = inicio.get('todos');
  const texto = String(inicio.get('tareasIniciales') ?? '');
  inicio.delete('todos');
  inicio.delete('tareasIniciales');
  if (inicio.get('operacion') !== 'iniciar' || (todos !== null && todos !== 'si') ||
      (!seleccionado && todos !== 'si'))
    throw new ErrorScrum('Revisá el equipo seleccionado y el inicio del sprint.');
  if (todos === 'si' && actual.sprints.length)
    throw new ErrorScrum('El inicio conjunto requiere que todos los equipos estén sin sprints.');
  if (!ids.length) throw new ErrorScrum('El equipo no tiene integrantes activos en la materia.');
  if (texto.length > 8_000) throw new ErrorScrum('Acortá la lista de tareas iniciales.');
  const tareas = texto.split(/\r\n?|\n/).map(linea => linea.trim()).filter(Boolean);
  if (tareas.length > 12 || tareas.some(linea => linea.length > 120))
    throw new ErrorScrum('Indicá hasta 12 tareas, una por línea, de hasta 120 caracteres cada una.');

  const nombreBase = nuevoEquipo(numero).nombre;
  const orden = [...ids].sort((a,b) => a - b);
  if (!seleccionado) {
    inicio.set('nombre', nombreBase);
    inicio.set('lider', String(orden[0]));
    inicio.set('referente', String(orden[1] ?? orden[0]));
  }

  let equipo = aplicar(actual, inicio, ids, hoy, limites);
  for (const [i, titulo] of tareas.entries()) {
    const fdTarea = new FormData();
    fdTarea.set('operacion', 'tarea');
    fdTarea.set('titulo', titulo);
    fdTarea.set('responsable', String(orden[i % orden.length]));
    fdTarea.set('estado', 'hacer');
    equipo = aplicar(equipo, fdTarea, ids, hoy, limites);
  }
  return equipo;
}
