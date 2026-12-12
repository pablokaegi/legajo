# Scrum en el aula

## Recorrido para una clase

Desde [Scrum en el aula](https://legajo.alere.prod.page/agrupamientos/scrum), abrí un trabajo de tu materia. También podés entrar desde la planilla de clase o desde la pestaña **Scrum en el aula** de una distribución de equipos. Los bancos del curso siguen su propio recorrido.

Para preparar un nuevo trabajo, elegí **Armar equipos**. Podés definir el tamaño y el criterio. Si hay votación, cerrala antes de planificar el sprint. Con la distribución confirmada comienza la actividad.

### Primera clase

1. Acordá un producto alcanzable en pocas clases. Por ejemplo, para Ciencias, explicar en una lámina qué cambia en una red alimentaria cuando disminuye una especie.
2. Elegí una condición observable. El equipo debe mostrar dos relaciones entre especies y justificar una predicción con datos.
3. Asigná un líder para facilitar la conversación y un referente de entrega para revisar el producto. Los demás integrantes también asumen tareas. Los roles se pueden rotar.
4. Anotá una tarea por línea. Si elegís **Iniciar en los equipos** cuando todavía no hay sprints, todos reciben la misma consigna, plazo y lista de tareas. Cada equipo conserva sus propios responsables y su avance. También hay ejemplos editables.
5. Proyectá nombres y roles desde la pizarra. Los comentarios de clase y los pedidos de ayuda permanecen en el tablero docente.

### Clases siguientes

**Daily.** Dedicá tres minutos por equipo. El vocero cuenta qué lograron, qué van a hacer y qué ayuda necesitan. Hay un registro por día y por sprint. Si volvés a guardarlo en la misma fecha se actualiza. El panel indica quién pidió ayuda en su última reunión.

**Tablero.** El backlog reúne ideas para más adelante. Las tareas elegidas para la ronda pasan a Por hacer, En curso y Hechas. Para empezar, asigná un responsable. Para terminar, anotá una evidencia concreta, por ejemplo qué se observó o dónde quedó el producto. El progreso cuenta tareas comprometidas y terminadas. No modifica ninguna calificación.

### Cierre

En **Revisión y retro**, el equipo presenta el producto, identifica qué conviene mantener y propone una mejora para la próxima clase. Confirmar el cierre deja la ronda en modo de lectura. Al iniciar la siguiente se sugieren nuevos roles y las tareas sin terminar vuelven al backlog. El historial conserva las dailies, evidencias y acuerdos anteriores.

## Alcance de la demo

La carga se hace con el docente responsable o administración. No se generan enlaces públicos de edición ni nuevas cuentas para estudiantes. La lista de integrantes se verifica con Moodle en las lecturas y escrituras. Los datos del tablero se guardan en Legajo. Los plazos y el registro diario usan la fecha de Córdoba.

La migración aditiva `0016_scrum_aula` agrega una fila por equipo que inicia el trabajo. La escritura verifica la versión que abrió el docente y el grupo confirmado. El inicio conjunto es una sola transacción. Al vencer el sprint, se puede completar el cierre y empezar otro si el trabajo sigue vigente.

## Validación local

```sh
node --import tsx --test deploy/demo/scrum.test.mts deploy/demo/arranque-scrum.test.mts deploy/demo/curso-scrum.test.mts deploy/demo/scrum-pizarra.test.mts deploy/demo/pizarra.test.mjs
```
