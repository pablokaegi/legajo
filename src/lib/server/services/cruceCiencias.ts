import { ESTADOS_ORAL, NOMBRES_APOYO_ORAL, VERSION_RUBRICA_ORAL, notaOral, type ApoyoOral } from '../../aula/oral.js';
import type { leerCuestionarioCiencias } from '../moodle/cuestionario-ciencias.js';
import type { aulaOrales, fichasApoyo } from '../db/schema.js';

type Cuestionario = Awaited<ReturnType<typeof leerCuestionarioCiencias>>;
type Alumno = Cuestionario['estudiantes'][number];
type Objetivo = Cuestionario['objetivos'][number];
type Oral = Pick<typeof aulaOrales.$inferSelect,
  'alumnoMoodleId' | 'estado' | 'versionRubrica' | 'caudales' | 'unidades' | 'justificacion' | 'apoyo'>;
type Ficha = Pick<typeof fichasApoyo.$inferSelect,
  'alumnoMoodleId' | 'ajuste' | 'ofrecido' | 'revision' | 'decision'>;

// La versión 2 observa dos habilidades en un mismo criterio. La unidad es evidencia complementaria.
const criterios = {
  'Calcula caudales': 'caudales',
  'Compara caudales': 'caudales',
  'Reconoce una comparación justa': 'justificacion'
} as const satisfies Record<Objetivo, 'caudales' | 'justificacion'>;

// Preguntas para conversar sobre el apoyo efectivamente registrado en el oral.
// La oferta de la ficha puede referirse a otro apoyo o a otra fecha.
const preguntas: Record<ApoyoOral, string> = {
  lectura: '¿Qué parte de la consigna entendió mejor al escucharla?',
  guia_visual: '¿Qué paso pudo resolver con la guía sin otra indicación?',
  comunicador: '¿Qué parte de la explicación pudo expresar con el comunicador?',
  tiempo_adicional: '¿Qué pudo completar o revisar con el tiempo extra del oral?',
  otro: '¿En qué parte de la tarea le resultó útil el apoyo del oral?'
};

function rubrica(fila: Oral | undefined) {
  if (!fila) return { estado: 'Sin registro', puntos: null, apoyo: null };
  if (fila.estado !== 'evaluado') return { estado: ESTADOS_ORAL[fila.estado], puntos: null, apoyo: null };
  const apoyo = fila.apoyo ? NOMBRES_APOYO_ORAL[fila.apoyo] ?? null : null;
  if (fila.versionRubrica !== VERSION_RUBRICA_ORAL) {
    return { estado: 'Otra versión de la rúbrica', puntos: null, apoyo };
  }
  const { caudales, unidades, justificacion } = fila;
  const nota = notaOral(fila);
  if (nota === null) return { estado: 'Rúbrica incompleta', puntos: null, apoyo };
  return { estado: 'Evaluado', puntos: { caudales, unidades, justificacion, nota }, apoyo };
}

// Moodle ya validó nombres, escala, identidad y unicidad. Los intentos vienen del más reciente al más antiguo.
function evolucion(alumno: Alumno, indice: number) {
  const mediciones: { intento: number; valor: number }[] = [];
  if (!alumno.errorLectura) {
    for (const intento of alumno.intentos) {
      const valor = intento.puntajes?.[indice];
      if (intento.estado !== 'Finalizado' || valor == null) continue;
      mediciones.push({ intento: intento.numero, valor });
      if (mediciones.length === 2) break;
    }
  }
  const [actual = null, anterior = null] = mediciones;
  const cambio = !actual ? 'Sin datos' : !anterior ? 'Inicial' :
    actual.valor === anterior.valor ? 'Se mantiene' : actual.valor > anterior.valor ? 'Subió' : 'Bajó';
  return { actual, anterior, cambio };
}

function proximaObservacion(nombre: Objetivo, nivel: number | null, unidades: number | null) {
  switch (nombre) {
    case 'Calcula caudales':
      return nivel === 2
        ? 'En el oral resolvió el cálculo. Pedile que muestre cómo pasa de litros y minutos a L/min en otro ejemplo.'
        : unidades === 2
          ? 'Pedile que calcule el caudal de cada canilla y explique qué divide por qué.'
          : 'Pedile que divida los litros por los minutos y escriba L/min junto a cada resultado.';
    case 'Compara caudales':
      return 'Dale dos caudales ya calculados y pedile que elija el mayor. Así se puede observar la comparación por separado.';
    case 'Reconoce una comparación justa':
      return nivel === 2
        ? 'En el oral justificó su decisión. Probá con otra situación y preguntale qué condiciones mantendría iguales.'
        : 'Pedile que explique qué mantendría igual en ambas canillas y qué dato respalda su decisión.';
  }
}

function seguimiento(alumno: Alumno, objetivos: Cuestionario['objetivos'], fila?: Oral, acuerdo?: Ficha) {
  const oral = rubrica(fila);
  const resultados = objetivos.map((nombre, indice) => {
    const criterio = criterios[nombre];
    const nivel = oral.puntos?.[criterio] ?? null;
    const serie = evolucion(alumno, indice);
    return { nombre, criterio, nivel, ...serie };
  });
  // Solo contar logros de un mismo intento completo. Nunca sumar resultados de fechas distintas.
  function logros(fuente: 'actual' | 'anterior') {
    const intento = resultados[0]?.[fuente]?.intento;
    if (!intento || !resultados.every(r => r[fuente]?.intento === intento)) return null;
    return { intento, cantidad: resultados.filter(r => r[fuente]?.valor === 1).length };
  }
  const actual = logros('actual');
  const anterior = logros('anterior');
  const revisar = resultados.find(r => r.actual && r.actual.valor < 1);
  let propuesta = null;
  if (revisar) propuesta = proximaObservacion(revisar.nombre, revisar.nivel, oral.puntos?.unidades ?? null);
  else if (resultados.every(r => r.actual?.valor === 1)) {
    if (oral.puntos?.unidades !== 2 && oral.puntos) propuesta = 'Pedile que exprese ambos caudales con sus unidades.';
    else if (oral.puntos?.caudales !== 2) propuesta = 'Pedile que muestre en voz alta cómo calcula y compara dos caudales.';
    else propuesta = 'Pedile que justifique una comparación nueva con datos y una condición que mantendría igual.';
  }
  const ficha = acuerdo ? {
    ajuste: acuerdo.ajuste, ofrecido: acuerdo.ofrecido, decision: acuerdo.decision, revision: acuerdo.revision
  } : null;
  const preguntaApoyo = oral.apoyo && fila?.apoyo ? preguntas[fila.apoyo] : null;
  return {
    id: alumno.id, nombre: alumno.nombre, errorLectura: alumno.errorLectura,
    intentos: alumno.errorLectura ? [] : alumno.intentos, oral, resultados, propuesta, ficha, preguntaApoyo,
    logros: actual ? { actual, anterior } : null
  };
}

// El padrón activo de Moodle gobierna la salida, incluso si Legajo conserva registros históricos.
export function cruzarCiencias(quiz: Cuestionario, orales: Oral[] | null, fichas: Ficha[] | null) {
  const porAlumno = new Map(orales?.map(f => [f.alumnoMoodleId, f]));
  const acuerdos = new Map(fichas?.map(f => [f.alumnoMoodleId, f]));
  return {
    titulo: quiz.titulo, limiteIntentos: quiz.limiteIntentos,
    errorOrales: orales === null, errorFichas: fichas === null,
    estudiantes: quiz.estudiantes.map(a => seguimiento(a, quiz.objetivos, porAlumno.get(a.id), acuerdos.get(a.id)))
  };
}
