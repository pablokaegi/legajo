# Notas de Legajo en Ciencias

Complemento para la demo Moodle 5.1 de Alere con MariaDB. La única operación `local_legajonotas_publicar` usa la cuenta técnica del oral y la capacidad `local/legajonotas:publicar` en el contexto del curso `ALERE-CIENCIAS-DEMO-V1`. El servicio de lectura, el Libro y el cuestionario se mantienen separados. La activación no genera ni imprime credenciales.

## Instalación en Uppcoder

1. Desde la raíz privada `/home/uppcoder/app/alere`, verificá la demo con el control de abajo. Antes de copiar, revisá que Moodle no tenga otras actualizaciones pendientes. Guardá el respaldo de la demo y comprobá que el nuevo directorio de destino esté libre.
2. Copiá únicamente esta carpeta a `campus/moodle/public/local/legajonotas`. El actualizador del Libro no instala ni actualiza este complemento.
3. Ejecutá la actualización y activación con el usuario del alojamiento. El verificador solo comprueba el alcance de la configuración. No publica notas.

```sh
cd /home/uppcoder/app/alere
phpdemo() { ./runtime/php -d max_input_vars=5000 -d memory_limit=384M -d zend.exception_ignore_args=1 "$@" ; }
phpdemo moodle/control.php verificar "$PWD/campus"
phpdemo campus/moodle/admin/cli/upgrade.php --non-interactive
phpdemo campus/moodle/public/local/legajonotas/cli/activar.php --activar
phpdemo campus/moodle/public/local/legajonotas/cli/activar.php --verificar
phpdemo moodle/control.php verificar "$PWD/campus"
```

Si falla algún paso, detené la instalación y revisá el diagnóstico. La activación admite reintentos. El sembrado inicial antiguo comprueba exactamente cinco funciones en el servicio del oral. No vuelvas a ejecutar ese sembrado sobre la demo activada.

## Publicación

Una evaluación tiene clave UUID en minúscula y nombre fijo de hasta 140 caracteres. El calificador identifica su ítem por `ALERE-SUM-` seguido de la clave. Enviá entre 1 y 500 estudiantes activos, sin repeticiones, con `userid`, `nota` entera de 1 a 10 y `anterior` igual a la última nota sincronizada o −1 para una celda sin calificar. No envíes las filas pendientes. El ítem manual conserva el rango de Moodle de 0 a 10.

La respuesta contiene `itemid`, `idnumber` y una lista `filas` de identificadores y estados. Para `creada`, `igual` o `actualizada`, contrastá la nota en el calificador antes de marcar la entrega como verificada. En `bloqueada` o `conflicto`, revisá la calificación en Moodle. Después de un corte repetí la misma solicitud con la misma clave.

La tabla local de correspondencias solo conserva la clave y los identificadores de curso e ítem. Las notas, su historial y sus eventos son del calificador de Moodle. El complemento no adopta columnas ajenas ni recrea una columna si Moodle la eliminó o cambió de identificador. Las operaciones de escritura se serializan por curso y cada nota se contrasta bajo bloqueo dentro de una transacción.
