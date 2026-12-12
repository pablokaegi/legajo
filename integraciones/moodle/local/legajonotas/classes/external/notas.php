<?php
namespace local_legajonotas\external;

use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_legajonotas\publicacion;

defined('MOODLE_INTERNAL') || die();

final class notas extends external_api {
    public static function publicar_parameters(): external_function_parameters {
        return new external_function_parameters([
            'courseid' => new external_value(PARAM_INT, 'Curso'),
            'clave' => new external_value(PARAM_RAW, 'UUID de la columna'),
            'nombre' => new external_value(PARAM_RAW, 'Nombre de la evaluación'),
            'notas' => new external_multiple_structure(new external_single_structure([
                'userid' => new external_value(PARAM_INT, 'Estudiante'),
                'nota' => new external_value(PARAM_FLOAT, 'Nota entera de 1 a 10'),
                'anterior' => new external_value(PARAM_FLOAT, 'Última sincronizada o -1 si estaba vacía'),
            ])),
        ]);
    }

    public static function publicar(int $courseid, string $clave, string $nombre, array $notas): array {
        global $USER, $DB, $CFG;
        $p = self::validate_parameters(self::publicar_parameters(), compact('courseid', 'clave', 'nombre', 'notas'));
        if ($courseid <= 1 || $courseid !== (int)get_config('local_legajonotas', 'courseid')
                || $courseid !== (int)get_config('local_legajolibro', 'courseid')
                || (int)$USER->id !== (int)get_config('local_legajonotas', 'userid')
                || $USER->username !== 'alere-servicio-oral' || $CFG->wwwroot !== publicacion::ORIGEN
                || !$DB->record_exists('course', ['id' => $courseid, 'idnumber' => publicacion::CURSO, 'visible' => 1])) {
            throw new \moodle_exception('rechazado', 'local_legajonotas');
        }
        $contexto = \context_course::instance($courseid);
        self::validate_context($contexto);
        require_capability('local/legajonotas:publicar', $contexto);
        if (!is_enrolled($contexto, $USER, '', true)) {
            throw new \moodle_exception('rechazado', 'local_legajonotas');
        }
        return publicacion::guardar($contexto, $p);
    }

    public static function publicar_returns(): external_single_structure {
        return new external_single_structure([
            'itemid' => new external_value(PARAM_INT, 'Ítem de calificación'),
            'idnumber' => new external_value(PARAM_RAW, 'Referencia estable'),
            'filas' => new external_multiple_structure(new external_single_structure([
                'userid' => new external_value(PARAM_INT, 'Estudiante'),
                'estado' => new external_value(PARAM_ALPHA, 'creada, actualizada, igual, bloqueada o conflicto'),
            ])),
        ]);
    }
}
