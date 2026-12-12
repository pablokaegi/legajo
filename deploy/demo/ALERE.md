# Publicar la demo de Alere

La única rama que leen los dos servicios es [demo/alere](https://github.com/pablokaegi/legajo/tree/demo/alere). Cada alojamiento hace su propia consulta de solo lectura a GitHub, aproximadamente cada tres minutos mientras funciona. Los cambios cercanos se agrupan en la última revisión. No hace falta dejar una computadora encendida, autorizar una aplicación en GitHub ni abrir una terminal en los servidores.

## Para publicar

1. En `demo/alere`, verificá los cambios con Node 22 y la configuración de pruebas descrita en [AGENTS.md](../../AGENTS.md). Usá `npm ci`, `npm run check` y `npm run build`. Compará los diagnósticos con el estado anterior.
2. Incluí en el commit el código y el directorio `build/` generado. El servidor ejecuta ese artefacto. Un cambio de Svelte sin recompilar deja visible la versión anterior de la interfaz. El complemento de Moodle está en `integraciones/moodle/local/legajolibro/`.
3. Subí la rama con `git push origin demo/alere`. Si Legajo estaba suspendido, abrí [el ingreso](https://legajo.alere.prod.page/auth) en un navegador para despertarlo. Dejá unos minutos para la publicación.
4. Desde la copia local actualizada, ejecutá `python -X utf8 deploy/demo/paridad.py`. Los siete controles deben dar OK. Revisan ingresos, acceso restringido, versión del servidor y cliente y coincidencia de las revisiones. [Estado de Legajo](https://legajo.alere.prod.page/alere-version.json) y [estado de Moodle](https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud/alere-version.json) muestran el commit, el identificador del build de Legajo y la huella del código del complemento.

Los servicios actualizan por separado. Es posible que durante unos minutos sirvan revisiones distintas. Para volver atrás publicá un commit que revierta el cambio y su build. El control rechaza las reescrituras del historial.

## Comprobar matrícula y notas

La [guía de orales, evaluaciones y recuperatorios](EVALUACIONES.md) detalla la carga directa en Legajo, la sincronización con Ciencias y el alcance del régimen numérico común.

La [guía de la planilla de clase](PLANILLA.md) explica la carga grupal, la selección de sumativas de Moodle y la consulta del promedio por docente desde el gabinete.

En [Estado de Moodle](https://legajo.alere.prod.page/admin/status), una cuenta administradora puede ver el número de estudiantes activos y comprobar que el oral figure en un informe real del curso. La comprobación usa el servicio de lectura y consulta un solo informe. No guarda la nota ni muestra la identidad del estudiante en el diagnóstico.

El listado de alumnos y los informes se consultan en Moodle al abrir o recargar la vista. La lista de cursos admite hasta una hora de caché. En Ciencias el rol de lectura necesita ver participantes, calificaciones y las actividades de tarea y cuestionario. Si aparece solo el total del curso, revisá los permisos de vista de cada actividad. El rol de lectura no necesita calificar.

El cuestionario de Ciencias es formativo. Sus intentos y objetivos se consultan por separado del promedio del curso. Una calificación pendiente y un cero son estados distintos.

### Seguimiento por objetivo en Gabinete

Abrí [el tablero de Ciencias](https://legajo.alere.prod.page/gabinete/aula-ciencias) con el rol de gabinete del curso o administración. Al actualizar, Legajo consulta la matrícula activa y los intentos en Moodle. Lee la rúbrica vigente y el acuerdo de la ficha en dos consultas locales, sin guardar copias. Para revisar un acuerdo, abrí la ficha del estudiante desde su tarjeta.

El criterio de caudales del oral abarca el cálculo y la comparación. Unidades aporta evidencia complementaria. La justificación se contrasta con el reconocimiento de una comparación justa. Cada instrumento conserva su escala. El tablero compara por objetivo los dos últimos intentos finalizados con puntaje. Si hay uno solo, muestra «Inicial». El piloto parte de un intento por estudiante. Las revisiones de la rúbrica y los acuerdos de la ficha no generan intentos.

El apoyo registrado en el oral, el ofrecimiento de la ficha y los tiempos de Moodle describen cosas distintas. El intervalo entre apertura y entrega puede incluir pausas. Para valorar un apoyo, contrastá observaciones de actividades comparables y consultá al estudiante.

En la prueba del 12/12/2026 se habilitó un segundo intento individual para María y Juan en el campus de demostración. Se conservaron los límites de 20 y 30 minutos respectivamente. Las respuestas son simuladas y el tablero consulta los datos guardados en las dos aplicaciones.

| Estudiante ficticio | Oral sobre 10 | Cálculo | Comparación | Comparación justa | Logros del cuestionario |
| --- | --- | --- | --- | --- | --- |
| María | 8,33 | 1 → 1 | 1 → 1 | 0 → 1 | 2/3 → 3/3 |
| Juan | 6,67 | 0 → 1 | 1 → 0 | 1 → 1 | 2/3 → 2/3 |

La ficha de Juan deja pendiente la revisión del tiempo adicional. La de María queda sin acuerdo. Para repetir la demostración, abrí el historial de cada estudiante. Los dos intentos ya están guardados. Las pruebas locales reproducen también intentos en curso, correcciones parciales y errores de lectura.

### Trayectoria entre materias

En [Trayectorias](https://legajo.alere.prod.page/gabinete/por-materia), el equipo ve únicamente las materias habilitadas en las que el estudiante tiene matrícula activa. En [Usuarios](https://legajo.alere.prod.page/admin/usuarios), la cuenta ficticia de gabinete tiene seleccionados Ciencias, Matemática y Geografía. Se mantiene desmarcado el acceso institucional. La cuenta administradora sirve para el [recorrido de demostración](RECORRIDO.md) y ve también Lengua y Literatura, Historia, Inglés, Biología y Educación Tecnológica. La matrícula de la demo tiene 12 estudiantes en cada materia. Las diez altas nuevas no permiten iniciar sesión. Los nombres visibles de los dos perfiles originales ahora son María López y Juan Pérez, con los mismos identificadores internos que antes.

El cruce por objetivos requiere acordar la rúbrica al preparar la actividad. En Moodle, el número de identificación del ítem de calificación lleva el código `ALERE-OBJ-MAGNITUDES-01` para comparar magnitudes o `ALERE-OBJ-DATOS-01` para justificar con datos. Cambiá el sufijo numérico de dos o más cifras por actividad. Usá una calificación numérica de 0 a 2, con 0 sin resolver, 1 parcial y 2 logrado. La fecha es la de calificación. Si se califican simultáneamente varias actividades, el equipo debe revisar el orden. La comparación utiliza los registros fechados con entero válido y código conocido. Las demás notas visibles conservan su escala en la lista por materia.

Hay 24 evaluaciones sobre 10 y diez actividades sobre 2. Las de rúbrica están en Matemática, Geografía, Lengua y Literatura e Historia. Se conservan además las dos notas del oral de Ciencias, con el resto de los orales pendientes. El informe consulta Moodle al abrirse. La revisión del apoyo sigue vinculada a Ciencias. Evitá reutilizar un código si los criterios o las escalas son distintos.

Ejecutá las pruebas con datos ficticios en memoria mediante `node --import tsx --test deploy/demo/moodle-lectura.test.mts deploy/demo/blitz-politica.test.mjs deploy/demo/cuestionario-ciencias.test.mts deploy/demo/cruce-ciencias.test.mts deploy/demo/trayectoria.test.mts deploy/demo/objetivos-transversales.test.mts deploy/demo/pizarra.test.mjs`.

### Apoyos del gabinete

La [revisión documental y el ejemplo de Juan](REVISION-GABINETE.md) acompañan la [hoja de ruta](https://legajo.alere.prod.page/gabinete/guia). Para validar el catálogo, las referencias, el circuito de protección y las fechas usá `node --import tsx --test deploy/demo/guia-gabinete.test.mts`.

### Informes y Preceptoría

La [guía de comunicaciones familiares](FAMILIAS.md) describe los permisos, las firmas del libro disciplinario, las solicitudes de reincorporación, los enlaces de viajes y la preparación individual de mensajes.

## Qué cambia en cada servidor

- **Legajo** prepara un directorio privado con el build, dependencias, migraciones de la demo y su inicializador. Verifica el arranque en un puerto local antes de reemplazar el proceso web. Si falla ese arranque, conserva la aplicación activa. El nuevo proceso puede demorar unos segundos en aceptar solicitudes. El panel de Blitz muestra el commit de la imagen inicial y los registros muestran las revisiones que tomó después.
- **Moodle** comprueba la instalación, el curso ficticio, los tiempos de María y Juan y la integridad del complemento. Cuando cambia el plugin, valida PHP, intercambia la carpeta, limpia las cachés y vuelve a verificar. Si falla el control posterior intenta restaurar el plugin anterior. Si solo cambió Legajo, registra la revisión sin reinstalar el complemento.
- **Los datos de la demo se conservan** al actualizar. Esto incluye cuentas, claves, archivos y actividades. Para transferir una nota o editar un Libro se siguen usando las acciones de Legajo. El despliegue no vuelve a sembrar usuarios ni calificaciones.

## Mantenimiento

Los scripts del supervisor, el contenedor y el propio mecanismo de despliegue se instalan por separado. Los cambios a la imagen de Legajo requieren reconstruir `deploy/demo/blitz.Dockerfile` en Blitz. Los cambios de esquema o versión del complemento (`db/`, `version.php`) se detienen para revisar la migración de Moodle. La instalación automática del núcleo o la sustitución de la base quedan fuera de este proceso. Una reversión del código no deshace una migración de datos.

En Uppcoder el supervisor de la demo ejecuta el cron y el instalador `activar-campus.sh` incorpora la consulta a GitHub. Conserva una copia del script previo en `~/app/alere/moodle/instalar-actualizado.sh.antes-de-git`. Los registros del actualizador están en `~/app/alere/revisiones/registro.log`. Para inspeccionar Legajo consultá **Logs** en Blitz. El repositorio debe seguir siendo público para que se pueda consultar sin credenciales. Solo las personas de confianza deben poder escribir en la rama porque cada push puede ejecutar código en los servidores de la demo.
