import type { Fuente } from './evidencia.js';

export type Nivel = 1 | 2 | 3;
export const NIVELES = { 1: 'Universal', 2: 'Focalizado', 3: 'Intensivo' } as const;

export interface Ruta {
  id: string;
  nivel: Nivel;
  motivo: string;
  estrategia: string;
  comprobar: string;
  responsable: string;
  acciones: [string, string, string];
  indicador: string;
  ejemplo: string;
  revisar: string;
  cautela: string;
  respaldo: string;
  fuentes: Fuente[];
}

// El respaldo resume los estudios. Los pasos, indicadores y ejemplos son propuestas locales.
export const RUTAS: Ruta[] = [
  {
    id: 'asistencia', nivel: 2, motivo: 'Inasistencias o desconexión',
    estrategia: 'Acordar un referente para sostener la asistencia',
    comprobar: 'Verificá las clases efectivamente dictadas, la exactitud del registro y en qué días aparece la dificultad. Preguntá en privado qué facilita venir y qué lo complica.',
    responsable: 'Referente estable elegido con el estudiante y preceptoría',
    acciones: [
      'Revisen juntos una semana concreta. Elegí una barrera que la escuela pueda modificar y una fortaleza que ayude a resolverla.',
      'Acordá una acción concreta, como anticipar materiales tras una ausencia. Definí quién la hará y cómo incluir a la familia cuando corresponda.',
      'Reservá un encuentro breve y regular. Escuchá qué funcionó, revisá las clases pendientes y acordá el siguiente paso.'
    ],
    indicador: 'Días presentes sobre días previstos con asistencia confirmada. Anotá aparte cuántos encuentros acordados se realizaron.',
    ejemplo: 'Pasar de 3 de 5 días presentes a 4 de 5 en semanas comparables.',
    revisar: 'Si faltan registros, completalos antes de interpretar. Si el obstáculo continúa, coordiná una respuesta institucional con el equipo y revisá el acuerdo con el estudiante.',
    cautela: 'Un encuentro semanal es una adaptación posible. El programa Check & Connect implica mentoría sostenida. Una falta cargada en dos materias puede corresponder al mismo día.',
    respaldo: 'Resultados mixtos. El WWC encontró beneficios de permanencia en dos estudios con 238 estudiantes con discapacidad, sin efecto claro en finalización. Un ensayo posterior con 553 estudiantes de secundaria general no encontró diferencias significativas en abandono, graduación ni progreso académico.',
    fuentes: ['permanencia','heppen','mentor','sinclair']
  },
  {
    id: 'cico', nivel: 2, motivo: 'Necesita ayuda para retomar la tarea',
    estrategia: 'Ensayar una rutina de entrada y cierre',
    comprobar: 'Pedí una descripción concreta de lo que pasa antes y después. Verificá que entiende la consigna, puede hacer la actividad y quiere recibir devoluciones de un adulto. Si la dificultad es de acceso, adaptá la tarea primero.',
    responsable: 'Docente referente y docentes de los espacios acordados',
    acciones: [
      'Al comenzar el día, elegí con el estudiante una acción en positivo. Practiquen una forma de pedir ayuda cuando se trabe.',
      'En los momentos acordados, permití que se autoevalúe y dale una devolución privada sobre la acción. Diferenciá «sin oportunidad» de «todavía no».',
      'Al cerrar el día, revisen un logro y ensayen la próxima oportunidad. Acordá con él y la familia qué devolución resulta útil y segura.'
    ],
    indicador: 'Oportunidades en que usó la estrategia sobre oportunidades observadas. Contá aparte las devoluciones que el equipo pudo dar.',
    ejemplo: 'Pedir una pista y retomar la tarea en 3 de 4 ocasiones, partiendo de 1 de 4.',
    revisar: 'Si recibió las devoluciones y sigue trabado, revisá la dificultad de la tarea y la función de la conducta con el equipo. Si la tarjeta lo expone o incomoda, suspendela.',
    cautela: 'La tarjeta pertenece al estudiante y al equipo. Evitá exhibir puntajes, aplicar sanciones o modificar una calificación académica. Las metas y los momentos se acuerdan localmente.',
    respaldo: 'Check-In/Check-Out (CICO) se estudió como apoyo conductual. En seis estudios grupales el efecto medio fue menor en secundaria inicial que en primaria. En secundaria superior un piloto con 14 estudiantes aporta evidencia todavía limitada.',
    fuentes: ['cico','adolescentes','hawken']
  },
  {
    id: 'vinculo', nivel: 2, motivo: 'Evita pedir ayuda al docente',
    estrategia: 'Construir y reparar el vínculo con un adulto',
    comprobar: 'Preguntá con qué adulto se siente cómodo y en qué situaciones puede consultar. Observá si el problema se repite con distintas personas o en una sola materia.',
    responsable: 'Docente elegido con el estudiante y gabinete',
    acciones: [
      'Buscá un momento privado para escuchar qué le interesa y qué le dificulta participar. Aceptá una respuesta escrita si la prefiere.',
      'Acordá una señal discreta para llamar al docente. Reconocé una contribución concreta y reservá un momento para responder a esa señal.',
      'Después de un desencuentro, escuchá su versión, reconocé la parte del adulto y acuerden cómo volver a intentarlo.'
    ],
    indicador: 'Registrá si pudo pedir y recibir ayuda en las oportunidades previstas y preguntale si se sintió escuchado.',
    ejemplo: 'Usar la señal en dos clases y poder describir qué respuesta del adulto ayudó.',
    revisar: 'Si el estudiante no se siente seguro, ofrecé otro referente y revisá el contexto antes de insistir. Ante posible maltrato, priorizá protección.',
    cautela: 'No impongas una relación ni interpretes el silencio como falta de interés. Una conversación aislada no reproduce un programa de formación docente.',
    respaldo: 'Roorda y colaboradores reunieron 189 estudios sobre asociaciones entre vínculo, compromiso y rendimiento. Un ensayo de formación docente con 20 docentes y 190 estudiantes de secundaria inicial observó mejoras en el vínculo y en el tiempo de trabajo. La generalización es limitada.',
    fuentes: ['vinculo','emr']
  },
  {
    id: 'matematica', nivel: 2, motivo: 'Compara mal cantidades o unidades',
    estrategia: 'Representar las cantidades antes de comparar',
    comprobar: 'En Trayectorias buscá el mismo objetivo en actividades distintas. Pedí que explique un ejemplo y ubicá si el obstáculo está en la lectura, la elección de unidad, el cálculo o la comparación.',
    responsable: 'Docentes de las materias que comparten el objetivo y gabinete',
    acciones: [
      'Modelá en voz alta cómo comparar 1,5 litros con 900 mililitros. Representá ambas medidas en una tabla con la misma unidad.',
      'Resolvé otro ejemplo junto al estudiante. Preguntá qué unidad eligió y cómo sabe si el resultado es razonable.',
      'Ofrecé una situación nueva, por ejemplo distancias en un mapa. Usá el mismo criterio y conservá los apoyos de acceso acordados.'
    ],
    indicador: 'Comparaciones correctas con justificación sobre tareas equivalentes. Anotá el tipo de error y qué ayuda se ofreció y usó, por separado.',
    ejemplo: 'Pasar de 1 a 3 comparaciones justificadas en 4 problemas de dificultad similar.',
    revisar: 'Si convierte bien y compara mal, trabajá la relación entre cantidades. Si lo logra, verificá transferencia en otra materia antes de reducir el andamiaje.',
    cautela: 'El audio, el tiempo adicional o una tabla permitida no restan puntos por sí mismos. No mezcles objetivos o escalas para explicar una mejora.',
    respaldo: 'El WWC calificó como sólida la evidencia para representar visualmente los problemas y reflexionar sobre su resolución entre 4.º y 8.º grado en EE. UU. El ejercicio de unidades es un ejemplo local. En cursos superiores verificá su adecuación.',
    fuentes: ['problemas']
  },
  {
    id: 'lectura', nivel: 2, motivo: 'Lee pero pierde el sentido del texto',
    estrategia: 'Enseñar a recuperar la idea central',
    comprobar: 'Compará cómo responde al leer y al escuchar textos equivalentes cuando se evalúa comprensión. Preguntá qué palabras le resultan desconocidas. Separá comprensión, precisión lectora y acceso al texto.',
    responsable: 'Docente de Lengua, docente de la materia y gabinete',
    acciones: [
      'Anticipá vocabulario y conocimientos necesarios. Mostrá cómo identificar de qué trata un párrafo y qué dice sobre ese tema.',
      'Lean otro fragmento corto. Pedile que resuma con sus palabras, indique una pista textual y señale qué parte no entiende.',
      'Probá con un fragmento nuevo de dificultad similar. Permití respuesta oral o escrita según el objetivo y registrá qué estrategias usó.'
    ],
    indicador: 'Fragmentos en los que expresa la idea central y señala evidencia sobre el total trabajado. Diferenciá lectura autónoma de comprensión con audio.',
    ejemplo: 'Explicar la idea central y ubicar una pista en 3 de 4 fragmentos comparables.',
    revisar: 'Si el vocabulario bloquea el acceso, enseñalo explícitamente. Si persisten dificultades de precisión o fluidez, revisalas por separado con el equipo antes de cambiar el objetivo.',
    cautela: 'Un resultado con audio por sí solo no permite diagnosticar dislexia. No lo uses como medida de decodificación independiente.',
    respaldo: 'El WWC calificó como sólida la evidencia para las prácticas de comprensión de 4.º a 9.º grado en EE. UU. La transferencia al castellano, al texto elegido y a otros años requiere seguimiento.',
    fuentes: ['lectura']
  },
  {
    id: 'datos', nivel: 2, motivo: 'Le cuesta justificar con datos',
    estrategia: 'Escribir una conclusión y explicar su evidencia',
    comprobar: 'Elegí dos producciones con la misma rúbrica. Pedí que explique oralmente la relación entre el dato y la conclusión. Separá la interpretación de la fuente de la dificultad para escribirla.',
    responsable: 'Docente de la materia y equipo de Lengua',
    acciones: [
      'Mostrá cómo redactar una afirmación, seleccionar un dato pertinente y explicar por qué la sostiene. Compará el ejemplo con una respuesta que solo copia cifras.',
      'Con otra tabla, armen un párrafo juntos. Dejá que el estudiante elija un dato y explique su decisión. Modelá una revisión en voz alta.',
      'Pedí una respuesta individual con una fuente nueva. Invitá a señalar qué cambió al revisar su escrito y qué ayuda necesitó.'
    ],
    indicador: 'Respuestas que enlazan una conclusión, un dato pertinente y una explicación sobre el total de consignas equivalentes. Registrá el apoyo por separado.',
    ejemplo: 'Justificar 2 de 3 conclusiones con una evidencia y una explicación propias.',
    revisar: 'Si copia el dato sin justificar, practicá solo la conexión entre la cifra y la idea. Si lo explica oralmente, probá un organizador para escribir. Verificá luego con otra materia.',
    cautela: 'Revisá que la tabla sea accesible. Una dificultad para redactar puede ocultar una interpretación correcta.',
    respaldo: 'La guía del WWC para 6.º a 12.º grado califica como sólida la evidencia para enseñar explícitamente estrategias de escritura mediante modelado, práctica y reflexión. La consigna con tablas y el criterio de logro son adaptaciones locales.',
    fuentes: ['escritura']
  },
  {
    id: 'tutoria', nivel: 2, motivo: 'Necesita practicar con un compañero',
    estrategia: 'Organizar una tutoría recíproca breve',
    comprobar: 'Verificá que el contenido ya fue enseñado, que ambos aceptan participar y que no hay intimidación, conflicto ni sobrecarga. Una votación de afinidad por sí sola no alcanza.',
    responsable: 'Docente de la materia con supervisión del gabinete',
    acciones: [
      'Elegí una habilidad conocida. Mostrá cómo dar una pista y esperar una respuesta sin resolver la tarea por el otro.',
      'Entregá dos ejercicios equivalentes e intercambiá los papeles de quien explica y quien resuelve. Supervisá la calidad de las pistas.',
      'Pedí una resolución individual nueva. Hablá en privado con ambos sobre cómo se sintieron y qué les sirvió.'
    ],
    indicador: 'Resoluciones individuales correctas después de practicar y valoración de ambos participantes. Revisá que los dos hayan podido intervenir.',
    ejemplo: 'Resolver de forma individual 2 de 3 ejercicios equivalentes tras practicar en pareja.',
    revisar: 'Si el acierto depende de que el compañero dé la respuesta, volvé a modelar las pistas. Suspendé el emparejamiento si alguien se siente expuesto.',
    cautela: 'Evitá fijar los papeles de ayudante y ayudado. Ningún compañero debe encargarse del cuidado o la regulación de otro.',
    respaldo: 'La síntesis de EEF encuentra mejores resultados académicos al repasar contenidos ya enseñados y formar a quienes tutorizan. No permite concluir que una pareja elegida por el software resuelva aislamiento o acoso.',
    fuentes: ['tutoria','asientos']
  },
  {
    id: 'cooperacion', nivel: 1, motivo: 'Pocos participan en el grupo',
    estrategia: 'Distribuir aportes en una tarea cooperativa',
    comprobar: 'Observá en más de una actividad quién propone, quién decide y qué aportes quedan afuera. Consultá al grupo en privado. Si hay hostigamiento, intervení primero por la vía de protección.',
    responsable: 'Docente a cargo del grupo',
    acciones: [
      'Planteá una producción común que requiera distintas contribuciones. Por ejemplo, reunir un mapa, un gráfico y una explicación.',
      'Enseñá cómo invitar a participar, acordá roles rotativos y ofrecé opciones de respuesta escrita u oral sin exponer a nadie.',
      'Pedí que cada integrante explique su aporte y cómo se integró al resultado. Revisá el bienestar por separado.'
    ],
    indicador: 'Proporción de integrantes que hicieron un aporte recuperado en el trabajo y percepción de participación. Verificá si pudieron elegir cómo aportar.',
    ejemplo: 'Que los cuatro integrantes puedan reconocer su aporte en el informe grupal.',
    revisar: 'Si una sola persona decide, redistribuí materiales y modelá turnos. Si hay señales de malestar, suspendé la distribución y escuchá a cada estudiante.',
    cautela: 'El sociograma depende de quién tuvo oportunidad de elegir. No publiques preferencias ni asignes un compañero protector. Revisá cualquier cambio de banco con las personas involucradas.',
    respaldo: 'Un ensayo en 15 escuelas rurales de EE. UU. con 1.460 estudiantes de 7.º mostró mejoras en la conexión entre pares con cooperación estructurada. En un ensayo de asientos en primaria, sentar junto a un par prosocial no produjo una ventaja general frente al azar. Son intervenciones diferentes.',
    fuentes: ['colaboracion','asientos','cordoba']
  },
  {
    id: 'rutina', nivel: 1, motivo: 'Al grupo le cuesta iniciar la clase',
    estrategia: 'Enseñar una rutina de inicio accesible',
    comprobar: 'Observá en qué transición se pierde el grupo y si están disponibles los materiales, la consigna y el tiempo necesario. Preguntá qué paso genera dudas.',
    responsable: 'Docente y preceptoría',
    acciones: [
      'Mostrá el material, la primera acción y cómo pedir ayuda. Presentá la secuencia por escrito y de forma oral.',
      'Ensayá la rutina con el grupo. Pedí que muestren el primer paso y ofrecé una devolución específica y discreta.',
      'Repetí la rutina en clases comparables y retiren solo los recordatorios que ya resultan innecesarios.'
    ],
    indicador: 'Clases en que el grupo puede identificar e iniciar la primera acción sobre clases observadas. Comprobá si la consigna estuvo accesible.',
    ejemplo: 'Empezar la tarea acordada en 4 de 5 clases con la secuencia a la vista.',
    revisar: 'Si el problema afecta a gran parte del curso, modificá la consigna o el entorno antes de abrir casos individuales.',
    cautela: 'Iniciar rápido no demuestra comprensión. Conservá los ajustes de acceso y verificá qué se aprendió con una tarea diferente.',
    respaldo: 'La guía de EEF para primaria y secundaria recomienda enseñar conductas para el aprendizaje y trabajar rutinas consistentes. Su síntesis no valida una duración fija ni un puntaje de Legajo.',
    fuentes: ['conducta']
  },
  {
    id: 'individual', nivel: 3, motivo: 'Persiste una barrera pese al apoyo',
    estrategia: 'Ajustar el plan individual con evidencia repetida',
    comprobar: 'Reuní tareas comparables, adaptaciones acordadas y la perspectiva del estudiante. Verificá si recibió las oportunidades previstas. Si faltan datos, evitá atribuir el resultado a una dificultad personal.',
    responsable: 'Gabinete, docente del área y referente institucional',
    acciones: [
      'Elegí una habilidad prioritaria. Describí cómo la resuelve hoy y en qué condiciones. Acordá qué cambio común a las materias observarán.',
      'Seleccioná una adaptación, como modelar un paso adicional o sumar práctica guiada. Conservá el acceso y registrá cuándo se pudo implementar.',
      'Compará varias producciones nuevas con la misma rúbrica. Sumá la voz del estudiante y revisá si la estrategia ayuda en otra situación.'
    ],
    indicador: 'Serie de desempeños con el mismo objetivo y escala, oportunidades de práctica y apoyos efectivamente usados. Anotá también esfuerzo y bienestar.',
    ejemplo: 'Lograr una explicación completa en tres producciones comparables con la rúbrica acordada.',
    revisar: 'Si la implementación fue irregular, corregí esa barrera. Si fue consistente y persiste la dificultad, revisá la hipótesis con el equipo y acordá el siguiente ajuste o una consulta especializada cuando corresponda.',
    cautela: 'Escalar el apoyo requiere deliberación profesional. Una alerta, una nota baja o el vencimiento de un plazo no autorizan una derivación automática.',
    respaldo: 'NCII propone un proceso iterativo de intervención, medición y ajuste. Es un marco de trabajo. La guía del WWC sobre abandono escolar aporta respaldo moderado al acompañamiento individual intensivo para adolescentes desvinculados.',
    fuentes: ['intensificar','progreso','abandono']
  },
  {
    id: 'familia', nivel: 3, motivo: 'Hace falta coordinar escuela y familia',
    estrategia: 'Acordar un objetivo compartido y viable',
    comprobar: 'Preguntá al estudiante qué ayuda quiere y qué se puede compartir. Revisá con dirección si el contacto familiar es seguro y pertinente antes de convocar.',
    responsable: 'Gabinete y referente escolar con el estudiante y su familia',
    acciones: [
      'Empezá con una fortaleza y una producción concreta. Escuchá qué dificultades y recursos reconocen en casa y en la escuela.',
      'Relacioná el aprendizaje con un interés del estudiante. Acordá qué facilitará la escuela y qué acompañamiento familiar resulta posible.',
      'Definí un canal privado y una revisión. Confirmá con el estudiante si el acuerdo le resultó útil y ajustá la carga.'
    ],
    indicador: 'Cumplimiento de los compromisos escolares y utilidad percibida por el estudiante en la tarea elegida.',
    ejemplo: 'Planificar una entrega semanal con el referente y poder explicar el siguiente paso.',
    revisar: 'Si el canal elegido no funciona, cambialo con la familia. Si el acuerdo aumenta la tensión o aparecen riesgos, revisá el encuadre con dirección.',
    cautela: 'No traslades la enseñanza al hogar. No infieras falta de compromiso de una respuesta tardía ni incluyas información de otros estudiantes.',
    respaldo: 'Hill y Tyson sintetizaron 50 estudios en secundaria inicial. Conversar sobre metas y estrategias se asoció con mejores resultados. La relación no demuestra que una entrevista produzca una mejora ni que ayudar con la tarea siempre sea beneficioso.',
    fuentes: ['familia']
  }
];

export function elegirRuta(id: string | null, nivel?: Nivel) {
  return RUTAS.find(r => r.id === id && (!nivel || r.nivel === nivel)) ??
    RUTAS.find(r => r.nivel === (nivel ?? 2)) ?? RUTAS[0];
}

export function priorizarProteccion(ids: readonly string[], urgente: boolean) {
  return urgente || ids.some(id => ['hostigamiento','ciberacoso','violencia_fisica','violencia_verbal'].includes(id));
}

// Solo texto de propuesta. El profesional registra aparte lo que observó y lo que aceptó el estudiante.
export function borradorAcuerdo(ruta: Ruta) {
  return [
    'Propuesta para acordar con el equipo y el estudiante',
    ruta.estrategia,
    'Participan ' + ruta.responsable.toLocaleLowerCase('es-AR') + '.',
    ...ruta.acciones.map((paso, i) => (i + 1) + '. ' + paso),
    'Qué observar · ' + ruta.indicador,
    'Al revisar · ' + ruta.revisar
  ].join('\n');
}
