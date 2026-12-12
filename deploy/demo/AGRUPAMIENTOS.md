# Bancos y trabajos en equipo

## Preparación de la demo

1. En [Agrupamientos](https://legajo.alere.prod.page/agrupamientos), ingresar con administración y elegir **Distribuir bancos**. Usar **Vincular materias a un curso** una sola vez por división. Elegir una matrícula de referencia y las otras materias de esa misma división. La validación exige al menos dos estudiantes y el mismo padrón activo. Los permisos de gabinete para bancos siguen el curso de referencia.
2. Desde **Preceptoría → Bancos del curso**, o como docente habilitado, elegir el curso, nombre y período. El último día está incluido, según la fecha de Córdoba. Una división admite una reserva de bancos por período. Se puede votar por anticipado.
3. Las sesiones anteriores a la migración 0015 se identifican como históricas. Para las cerradas con votos se muestra una propuesta calculada. Revisarla, elegir un plazo y recuperar los votos para guardar el plano del curso. Se conserva el registro original de cada votante y el origen de la consulta.
4. En la tablet se requiere supervisión del adulto que inició sesión. Si se usan celulares, distribuir **un enlace individual por privado**. No proyectar el kiosco ni las pantallas de seguimiento. Se puede invalidar la tanda de enlaces sin borrar votos.
5. En una votación nueva el sistema asigna a cada participante cinco compañeros distintos o todos los demás en cursos pequeños. Cada calificación va de 1 a 5 y puede repetirse. El pedido de separación es opcional y admite una persona del curso, incluso fuera de la muestra. No elegir a alguien en la muestra no cuenta como rechazo.
6. Al recibir el último voto se guardan el resultado y, en bancos, el plano. Para cerrar antes se necesita al menos un voto y confirmar que se incluyen los pendientes. La simulación de faltantes está reservada al administrador de la demo alojada. Usarla solo con datos ficticios.
7. Mostrar el resultado desde **Abrir pizarra**. En bancos se busca el mayor número de parejas compatibles y se favorece la afinidad recíproca y la rotación. Puede haber bancos individuales. Si alguien deja de cursar, su lugar queda libre. Las altas posteriores requieren otra distribución.

## Trabajo por materia

En **Armar equipos de trabajo**, el docente elige la materia y un máximo de 2 a 10 integrantes. Por votación se usa una consulta propia del trabajo. Por azar se hace un sorteo. Por desempeño se buscan equipos heterogéneos. Se usa el promedio de notas vigentes de la planilla del docente del año y de las actividades visibles con nota de Moodle, sin volver a sumar las vinculadas. No se usa como nota oficial y se omiten los datos faltantes. Las restricciones de una votación se aplican a esa distribución.

## Seguimiento

En **Gabinete → Bancos y trabajos en grupo**, abrir la actividad y elegir **Abrir seguimiento**. Allí se consultan los puntajes recibidos y emitidos, los pedidos de separación, los antecedentes y las respuestas según el alcance de gabinete o administración. Un puntaje aislado no permite inferir un diagnóstico.

Al vencer el plazo o usar **Finalizar período antes de la fecha**, el equipo puede registrar cómo funcionó la distribución y generar encuestas. El botón de WhatsApp prepara el mensaje. El adulto elige el contacto y lo envía. Cada enlace dura siete días, admite una sola respuesta y puede revocarse o reemplazarse. La posesión del enlace permite responder, por lo que debe entregarse por privado. La gestión puede consultar el avance de respuestas. Los textos individuales y la nota de seguimiento son de acceso reservado.

## Validación

La demo aplica la migración aditiva `0015_distribuciones` antes de iniciar. Para las pruebas locales de este módulo, correr con Node 22 y las dependencias instaladas.

```sh
node --import tsx --test deploy/demo/distribuir.test.mts deploy/demo/muestra.test.mts deploy/demo/periodo-agrupacion.test.mts deploy/demo/seguimiento-agrupacion.test.mts deploy/demo/pizarra.test.mjs
```
