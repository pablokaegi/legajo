# Base de la demo Alere

La migración `0012_preceptoria` agrega curso y constancias a la gestión escolar. Para las siguientes migraciones elegí un `when` mayor que **todos** los anteriores en el diario. Las migraciones históricas 0002 a 0011 tienen fechas anteriores a 0001. No modifiques las entradas ya aplicadas. La prueba `deploy/demo/libro-familias.test.mts` verifica el orden a partir de 0012.

El esquema de Legajo se define en `src/lib/server/db/schema.ts`. El servicio `legajo-init` espera a que esté disponible el curso ficticio y aplica las migraciones numeradas a `legajo_demo`. Moodle usa su propia base `moodle_demo`.

En el primer arranque se crean las tablas. En los siguientes, el registro de migraciones permite continuar desde la última aplicada. Conservá los volúmenes de Docker entre versiones. [Preparación y actualización](../deploy/demo/README.md)
