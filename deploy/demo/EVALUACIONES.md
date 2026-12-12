# Orales, evaluaciones y recuperatorios por núcleo

## Recorrido en Ciencias

Entrá a [Orales y evaluaciones](https://legajo.alere.prod.page/cursos/2/evaluaciones) desde el curso o la planilla. Seleccioná año, etapa y fecha, y describí el aprendizaje que se recuperaría. Usá una columna por núcleo del ciclo y docente. Si tomás varios instrumentos en el mismo núcleo, registrá la valoración integrada del aprendizaje. La clave de la columna permanece estable al corregir.

- **Lección oral o evaluación.** Escribí las notas directamente en Legajo. Podés avanzar por la columna con Enter. Elegí «Guardar en Legajo» si la evidencia es interna. Con «Guardar y sincronizar», la aplicación guarda primero y envía la nota vigente a una columna propia del calificador de Ciencias. La opción está limitada al curso habilitado en la demo. Si corregís después de publicar, usá la misma opción para actualizar.
- **Actividad de Moodle.** Seleccioná una actividad con calificaciones visibles y guardá el vínculo. Al abrir la vista se vuelve a consultar el original. La escala de Moodle se normaliza a 0–10. Si da cero o una fracción, hace falta una valoración entera del docente para el régimen numérico. No se redondea automáticamente. Las recuperaciones se registran en Legajo sin cambiar la entrega de origen.
- **Asistencia.** La ausencia inicial queda sin calificar. Al tomar la evaluación diferida, quitá la marca antes de registrar la nota. La asistencia oficial se sigue gestionando en Preceptoría.
- **Seguimiento.** El primer recuperatorio se ofrece para un núcleo con nota menor a 7. El segundo solo se habilita si sigue pendiente. Cuando corresponde coloquio, confirmá el cierre de la recuperación, la fecha del colegio y los aprendizajes pendientes. Consultá siempre el año de origen, también para febrero del año siguiente. Las casillas vacías no equivalen a un cero.

En [Notas y promedio](https://legajo.alere.prod.page/cursos/2/promedio) cada núcleo aporta una sola vez su nota vigente. Las actividades de Moodle seleccionadas como evidencias adicionales dejan de contarse aparte si se vinculan a un núcleo. La vista muestra la parte procedimental, la sumativa y el resultado orientativo. Las notas de Moodle y el padrón se consultan al abrir o recargar. La carga en Legajo no requiere preparar primero una actividad, pero la verificación de matrícula sí necesita el campus conectado.

El docente modifica sus propias planillas de cursos asignados. Gabinete tiene consulta por curso y docente, con el historial de cada núcleo. Administración puede editar sus propias columnas y consultar las de los demás.

## Criterios de Córdoba para la demo

Se usa la secundaria de régimen numérico común en gestión estatal o privada. La [Resolución conjunta 11/2025 del 10 de febrero, art. 1 y anexo I, págs. 6 y 7](https://drive.google.com/file/d/1yruoB221AaNgttMFzG-nPC70D0691Syh/view) figura en las páginas 2, 9 y 10 de la copia difundida por el IPEM 38. La [Resolución 88/2025 para el ciclo 2026](https://www.igualdadycalidadcba.gov.ar/SIPEC-CBA/SIDPyTE/TransFORMARCba/2026/doc/res.88-2025-se-edu-sec-2026.pdf#page=9) remite a ese régimen. La [Unidad Pedagógica de primero y segundo](https://www.igualdadycalidadcba.gov.ar/SIPEC-CBA/SIDPyTE/TransFORMARCba/2026/doc/res.88-2025-se-edu-sec-2026.pdf#page=51) contempla una valoración cualitativa en primero y queda fuera de la planilla numérica.

- La escala parcial es de 1 a 10 en enteros. No se califica la inasistencia ni la disciplina. Se debe ofrecer una nueva evaluación ante ausencia, con la excepción que establece el régimen para la inasistencia injustificada.
- Se conserva la última nota de cada núcleo y el recorrido de las instancias anteriores. Se contemplan hasta dos recuperaciones. El coloquio aborda aprendizajes pendientes en diciembre y/o febrero. La [circular de inicio 2026, apartado de cierre del ciclo](https://es.scribd.com/document/973169216/Circular-2026) contempla posibles coloquios desde el 14 de diciembre y continuidad del 21 al 29. En otros ciclos se aplica solo un límite de mes, sujeto al calendario institucional. Las fechas de apertura permiten cargar posteriormente resultados ya obtenidos.
- En primera etapa se informa el proceso. La acreditación anual requiere al menos 7 por núcleo. Si hay registros de ambas etapas y todos los núcleos registrados llegan a 7, se muestra como referencia la media de las últimas notas en pasos de medio punto, hacia arriba. La institución debe verificar la integridad de las evidencias y el acuerdo pedagógico antes del cierre.
- El 30/70 es una preferencia configurable para seguimiento. No determina acreditaciones, promoción, condición de previo ni repetición. No se transmite al sistema de Gestión Estudiantes ni a CiDi.

## Sincronización y verificación

La migración aditiva `0014_nucleos` se aplica en Legajo. La [instalación del complemento de notas](../../integraciones/moodle/local/legajonotas/README.md) es independiente del actualizador de Libro. El complemento de notas solo opera sobre la demo identificada de Ciencias con el servicio restringido del oral. Al guardar se contrasta la respuesta del campus con una lectura del calificador. En caso de interrupción, comprobá la columna y reintentá desde la misma. Si hay una diferencia en Moodle, se conserva la nota remota y se requiere revisión. Una corrección del original que contradice un recuperatorio guardado deja esa fila pendiente de revisión y preserva su historial sin bloquear las demás filas.

```sh
node --import tsx --test deploy/demo/nucleos.test.mts deploy/demo/procedimental.test.mts deploy/demo/sumativas.test.mts
```
