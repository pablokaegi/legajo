# Comunicaciones familiares y Preceptoría en Alere

Guía de la demo · 12 de diciembre de 2026

## Una comunicación por estudiante

1. Elegí curso y estudiante. Verificá la identidad en el padrón de Moodle, en especial cuando hay homónimos.
2. Prepará una síntesis comprensible y revisá el texto exacto en **Compartir con la familia · WhatsApp**. Evitá diagnósticos, nombres de compañeros y detalles reservados. Las descargas internas del historial y el listado del curso quedan fuera de este circuito.
3. Contrastá el contacto con el adulto autorizado por la institución. El personal hace la verificación manual. La casilla no consulta la agenda del teléfono ni autentica al destinatario.
4. En un dispositivo compatible usá **Elegir aplicación** y elegí WhatsApp. [Las aplicaciones disponibles dependen del dispositivo](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share). Como alternativa, usá **Copiar mensaje** y pegalo en un chat individual. En equipos compartidos evitá que quede el texto en el portapapeles.
5. Volvé a verificar el nombre del contacto antes de enviar. El envío se completa en WhatsApp. Legajo no confirma entrega, lectura ni consentimiento. Si hay dudas, coordiná una entrevista por el canal institucional.

| Área | Dónde empezar | Información que se puede preparar |
| --- | --- | --- |
| Docencia | [Historial](https://legajo.alere.prod.page/observaciones/historial), abrir una observación | Selección de tarea, participación, trabajo áulico, conducta, advertencias por uso del celular y llegada tarde, o una síntesis redactada para ese estudiante. La nota libre original queda en Legajo. |
| Gabinete | [Casos](https://legajo.alere.prod.page/gabinete/casos), informe para la familia | Elegir entre los registros marcados para familia y redactar un mensaje. En situaciones de protección se indica el circuito institucional. El informe para Dirección queda separado. |
| Preceptoría | [Informe individual](https://legajo.alere.prod.page/preceptor/familias), elegir mes | Días de ausencia, llegada tarde y salida anticipada confirmados y públicos. Opcionalmente se puede incluir cantidad de amonestaciones, fechas de reincorporación autorizadas o una invitación para revisar un acta. El nombre aparece al imprimir el informe individual. |
| Viajes | [Salidas y viajes](https://legajo.alere.prod.page/institucional/salidas) | Solicitud individual con enlace de entrega. No adjuntes la lista de estudiantes. |

## Roles y registros

- [Administración de usuarios](https://legajo.alere.prod.page/admin/usuarios). Para una nueva alta de Preceptoría, asigná los cursos después de crear el rol. El acceso institucional requiere selección explícita. Las cuentas preexistentes conservan su alcance. Antes de entregar un PIN, revisá los demás roles de esa cuenta.
- [Faltas](https://legajo.alere.prod.page/preceptor/faltas). Una falta interna sigue siendo interna tras confirmarla. El panel general de uso interno puede contar más incidencias que el informe familiar. Cada fecha suma como máximo una vez por tipo. Los ceros no acreditan asistencia.
- [Libro disciplinario](https://legajo.alere.prod.page/preceptor/libro). Abrí el asiento que se generó al registrar la amonestación y revisá el texto. Para la constancia interna, firmá con la cuenta personal. Imprimí solo ese asiento tras revisar que no contenga datos de terceros. Registrá por separado el tomo o folio de cada firma en papel del estudiante y del responsable, conservando el original. No entregues tu sesión a la familia. Legajo conserva cuenta, hora y una huella del contenido. La constancia interna no es una [firma digital certificada](https://www.argentina.gob.ar/justicia/convosenlaweb/situaciones/cual-es-la-diferencia-entre-la-firma-electronica-y-la-firma).
- [Actas](https://legajo.alere.prod.page/preceptor/actas). El expediente queda en la institución. La comunicación permite invitar a la familia a revisarlo en privado.
- [Reincorporaciones](https://legajo.alere.prod.page/preceptor/reincorporaciones). Preceptoría registra una solicitud. Dirección o Administración la confirma individualmente con la referencia a la decisión. La confirmación conserva las faltas originales.
- **Viaje**. Seleccioná el curso de Moodle, registrá la aprobación institucional y elegí a los estudiantes. Prepará un enlace por estudiante y compartilo en privado. Quien posea el enlace puede consultar el viaje y cargar un documento. Si te equivocaste de destinatario, renová el enlace antes de recibir el archivo. La entrega se cierra al recibirlo, al cerrar o cancelar el viaje o al finalizar ese día en Córdoba. El personal debe revisar lo recibido y confirmar la identidad del firmante antes de tomar decisiones. Los archivos quedan en el servidor de la demo. No subas documentación real.

## Alcance de la actualización

La migración aditiva `0012_preceptoria` agrega el vínculo de curso para actas, salidas y reincorporaciones, la referencia de autorización y las constancias del libro. Los registros anteriores sin curso conservan su carácter histórico. No se les infiere un curso a partir del nombre. Los enlaces de viajes del formato anterior dejan de aceptar cargas. Si había uno pendiente, creá la salida con su curso y prepará una nueva entrega.

Usar solo alumnos, documentos y situaciones de prueba. Para repetir las pruebas locales de estas funciones ejecutá `node --import tsx --test deploy/demo/informes-familia.test.mts deploy/demo/preceptoria-registros.test.mts deploy/demo/libro-familias.test.mts deploy/demo/salidas.test.mts`.
