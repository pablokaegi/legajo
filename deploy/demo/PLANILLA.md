# Planilla y promedio de clase en Alere

## Una clase de Ciencias

Para lecciones orales, evaluaciones, recuperatorios y coloquios consultá la [planilla por núcleo](EVALUACIONES.md). El porcentaje de seguimiento es orientativo y se distingue de la referencia anual.

1. Entrá como docente de Ciencias. Abrí [Planilla de clase](https://legajo.alere.prod.page/cursos/2/clase), elegí fecha y bloque. Si ya existe la clase, podés corregirla. Para una segunda clase del mismo día, elegí otro bloque.
2. Activá solo lo que observaste. Podés apagar tarea, participación, trabajo áulico, conducta, uso del celular o llegada tarde. Un indicador apagado se guarda sin valor.
3. Tildá varios nombres, elegí los valores que querés cambiar y aplicalos al grupo. Repetí con otro grupo, incluso si se superpone. Los valores que no toques se conservan.
4. Para dejar personas fuera de la evaluación, elegilas y usá «Dejar al grupo sin evaluar». Se excluyen las ausencias públicas del curso en Preceptoría. En el primer bloque se respeta la tardanza pública registrada para ese día. Revisá también las novedades que todavía no se cargaron. Marcar una tardanza en clase no crea una falta oficial.
5. Revisá los valores de toda la lista y confirmá. Recién entonces se guarda el óptimo propuesto para los presentes que no tuvieron cambios. Al reabrir, los nuevos matriculados quedan sin evaluar. Editar actualiza la clase existente, y si otra ventana guardó cambios se debe recargar.
6. Abrí [Notas y promedio](https://legajo.alere.prod.page/cursos/2/promedio), tildá las evaluaciones sumativas correspondientes al período y guardá. El control de porcentajes recalcula la vista previa antes de guardar. El gabinete puede consultar la misma tabla y desplegar el detalle de cada estudiante desde su tablero, sin editar.

## Cómo se calcula

Cada tarea completa aporta 5 puntos y «No trajo» aporta 0. Cada participación aporta de 1 a 5. La nota procedimental se calcula como 10 × puntos obtenidos / puntos posibles. Cada registro activo vale hasta 5 puntos. Trabajo áulico, conducta, celular y tardanzas se muestran por separado. Una ausencia pública cargada después de la clase también se excluye al volver a consultar. Los registros puntuales se incluyen solo si el docente activa esa opción. Las alertas tempranas y los perfiles de agrupamientos mantienen las observaciones puntuales como fuente separada.

Moodle aporta las calificaciones visibles de actividades numéricas y notas manuales, normalizadas según el mínimo y el máximo de cada ítem. Se promedian en partes iguales las evaluaciones elegidas. Se descartan totales, escalas, indicadores de objetivos de Alere y exclusiones comunicadas por Moodle. Algunas configuraciones de Moodle no informan las exclusiones en el reporte. Revisá la selección al cambiar de período. Las fechas de Legajo solo filtran las evidencias procedimentales.

Con tarea sin entregar, participación de 3 y una sumativa de 8, la nota procedimental es 3/10 y el promedio orientativo da 6,50 con los pesos iniciales. Si falta una evaluación elegida o un componente necesario, el promedio queda pendiente. En la vista orientativa una calificación de Moodle de cero cuenta. La escala parcial de los núcleos exige una valoración de 1 a 10. Los cambios en Moodle se leen al recargar. El promedio se calcula en Legajo. Solo la opción de sincronizar una columna propia publica su nota vigente en el calificador.

Se guarda una configuración vigente por docente, curso y año. Los pesos iniciales son 30 % procedimental y 70 % sumativa. Cambiar el rango o las actividades reemplaza la selección vigente de ese año y recalcula la vista sin cambiar las evidencias de clase.

## Verificación

La demo aplica la migración aditiva `0013_planilla_aula` durante el despliegue. Los registros previos quedan con `clase_id` nulo. Se comprueban matrícula y alcance en cada lectura y acción. Solo el docente asignado o una cuenta de administración pueden registrar una clase propia.

```sh
node --import tsx --test deploy/demo/procedimental.test.mts deploy/demo/observaciones-puntuales.test.mts deploy/demo/sumativas.test.mts
```
