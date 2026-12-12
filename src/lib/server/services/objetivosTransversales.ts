import type { leerTrayectoria } from './trayectoria.js';

type Evidencia = Awaited<ReturnType<typeof leerTrayectoria>>['evaluaciones'][number];

// El docente identifica la evaluación una sola vez en el libro de Moodle.
// Solo se comparan las dos rúbricas comunes del piloto, sobre dos puntos.
const acuerdos = [
  { clave: 'MAGNITUDES', titulo: 'Comparar magnitudes',
    revisar: 'Proponé dos cantidades con unidades distintas. Observá si las lleva a la misma unidad antes de decidir cuál es mayor.',
    transferir: 'Probá con una situación nueva y pedile que explique qué unidades comparó.' },
  { clave: 'DATOS', titulo: 'Justificar con datos',
    revisar: 'Pedile que elija un dato de la tabla y explique cómo sostiene su conclusión.',
    transferir: 'Pedile que justifique su respuesta con otra fuente y explique por qué la eligió.' }
];

export function sintetizarObjetivos(filas: Evidencia[]) {
  return acuerdos.flatMap(({ clave, titulo, revisar, transferir }) => {
    const patron = new RegExp('^ALERE-OBJ-' + clave + '-[0-9]{2,}$');
    const serie = filas.flatMap(e => patron.test(e.idnumber ?? '') && e.escala === null &&
      e.minimo === 0 && e.maximo === 2 && e.fecha !== null && e.nota !== null &&
      [0, 1, 2].includes(e.nota) ? [{ ...e, fecha: e.fecha, nota: e.nota }] : [])
      .sort((a, b) => a.fecha - b.fecha || a.id - b.id);
    if (!serie.length) return [];
    const ultimo = serie[serie.length - 1];
    const previo = serie.at(-2);
    // Ante un empate la posición en Moodle no determina qué se evaluó primero.
    const simultaneas = !!previo && (previo.fecha === ultimo.fecha || previo.fecha === serie.at(-3)?.fecha);
    let seguidas = 0;
    for (let i = serie.length - 1; i >= 0 && serie[i].nota < 2; i--) {
      if (serie[i].fecha === serie[i-1]?.fecha) break;
      seguidas++;
    }
    const reiterado = !simultaneas && seguidas >= 2;
    const materias = new Set(serie.slice(-seguidas).map(e => e.cursoId)).size;
    const lectura = simultaneas ? 'Resultados simultáneos' : !previo ? 'Primera evidencia'
      : reiterado ? seguidas + ' actividades seguidas por reforzar' + (materias > 1 ? ' en ' + materias + ' materias' : '')
      : ultimo.nota === 2 && previo.nota === 2 ? 'Logrado en las dos últimas'
      : ultimo.nota > previo.nota ? 'Avance en la última actividad' : 'Revisar la última actividad';
    return [{ clave, titulo, serie, lectura, reiterado, accion: simultaneas
      ? 'Revisá con el equipo las actividades calificadas al mismo tiempo antes de interpretar su evolución.'
      : ultimo.nota === 2 ? transferir : revisar }];
  });
}
