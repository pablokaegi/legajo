<?php
namespace local_legajonotas;

defined('MOODLE_INTERNAL') || die();

/** Una columna manual por evaluación en el Moodle de demostración de Alere. */
final class publicacion {
    public const ORIGEN = 'https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud';
    public const CURSO = 'ALERE-CIENCIAS-DEMO-V1';
    private const FUENTE = 'local_legajonotas';

    private static function exigir(bool $ok): void {
        if (!$ok) {
            throw new \moodle_exception('rechazado', self::FUENTE);
        }
    }

    private static function valida(float $nota): bool {
        return $nota >= 1 && $nota <= 10 && $nota === floor($nota);
    }

    public static function guardar(\context_course $contexto, array $p): array {
        global $CFG, $DB;
        require_once($CFG->libdir.'/gradelib.php');
        self::exigir(preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/D', $p['clave']) === 1
            && $p['nombre'] === trim($p['nombre']) && $p['nombre'] !== '' && \core_text::strlen($p['nombre']) <= 140
            && preg_match('/[<>\p{Cc}]/u', $p['nombre']) === 0
            && count($p['notas']) >= 1 && count($p['notas']) <= 500);
        $vistos = [];
        foreach ($p['notas'] as $n) {
            self::exigir($n['userid'] > 0 && !isset($vistos[$n['userid']]) && self::valida($n['nota'])
                && ((float)$n['anterior'] === -1.0 || self::valida($n['anterior'])));
            $vistos[$n['userid']] = true;
        }
        // Serializar también la creación y el orden de las columnas del mismo curso.
        $lock = \core\lock\lock_config::get_lock_factory(self::FUENTE)->get_lock('curso_'.$p['courseid'], 5);
        self::exigir((bool)$lock);
        try {
            $tx = $DB->start_delegated_transaction();
            try {
                $rol = $DB->get_field('role', 'id', ['shortname' => 'student'], MUST_EXIST);
                foreach ($p['notas'] as $n) {
                    $id = $n['userid'];
                    self::exigir(is_enrolled($contexto, $id, '', true)
                        && $DB->record_exists('user', ['id' => $id, 'suspended' => 0, 'deleted' => 0])
                        && $DB->record_exists('role_assignments',
                            ['userid' => $id, 'roleid' => $rol, 'contextid' => $contexto->id]));
                }
                $item = self::columna($p);
                $filas = [];
                foreach ($p['notas'] as $n) {
                    $filas[] = ['userid' => $n['userid'], 'estado' => self::calificar($item, $n)];
                }
                if (array_intersect(['creada', 'actualizada'], array_column($filas, 'estado'))) {
                    self::exigir(grade_regrade_final_grades($p['courseid']) === true);
                }
                $tx->allow_commit();
                return ['itemid' => (int)$item->id, 'idnumber' => $item->idnumber, 'filas' => $filas];
            } catch (\Throwable $error) {
                // Moodle vuelve a lanzar la excepción tras revertir. No devolver mensajes del motor SQL.
                $tx->rollback(new \moodle_exception('rechazado', self::FUENTE));
            }
        } finally {
            $lock->release();
        }
    }

    private static function columna(array $p): \grade_item {
        global $DB;
        $numero = 'ALERE-SUM-'.$p['clave'];
        $propia = $DB->get_record('local_legajonotas_col', ['clave' => $p['clave']]);
        // En la MariaDB de la demo, bloquear antes de validar y mantener hasta el commit.
        $items = $DB->get_records_sql('SELECT * FROM {grade_items} WHERE courseid = ? AND idnumber = ? FOR UPDATE',
            [$p['courseid'], $numero]);
        $raiz = \grade_category::fetch_course_category($p['courseid']);
        self::exigir($raiz && !$raiz->get_grade_item()->is_hidden());
        if (!$propia) {
            // No adoptar una columna ajena con la misma clave, ni recrear una supuestamente sincronizada.
            self::exigir(!$items && !$DB->record_exists('course_modules', ['course' => $p['courseid'], 'idnumber' => $numero]));
            foreach ($p['notas'] as $n) {
                self::exigir((float)$n['anterior'] === -1.0);
            }
            $item = new \grade_item([
                'courseid' => $p['courseid'], 'itemtype' => 'manual', 'itemname' => $p['nombre'],
                'idnumber' => $numero, 'gradetype' => GRADE_TYPE_VALUE, 'grademin' => 0, 'grademax' => 10,
                'decimals' => 0, 'categoryid' => $raiz->id,
            ], false);
            self::exigir((bool)$item->insert(self::FUENTE));
            $DB->insert_record('local_legajonotas_col', (object)[
                'clave' => $p['clave'], 'courseid' => $p['courseid'], 'itemid' => $item->id,
            ]);
            return $item;
        }
        self::exigir((int)$propia->courseid === $p['courseid'] && count($items) === 1 && isset($items[$propia->itemid]));
        $item = new \grade_item($items[$propia->itemid], false);
        self::exigir($item->itemtype === 'manual' && $item->idnumber === $numero && $item->itemname === $p['nombre']
            && (int)$item->categoryid === (int)$raiz->id && (int)$item->gradetype === GRADE_TYPE_VALUE
            && (float)$item->grademin === 0.0 && (float)$item->grademax === 10.0
            && !$item->calculation && !$item->scaleid && !$item->outcomeid
            && (float)$item->multfactor === 1.0 && (float)$item->plusfactor === 0.0);
        return $item;
    }

    private static function calificar(\grade_item $item, array $n): string {
        global $DB, $USER;
        $id = (int)$n['userid'];
        $destino = ['itemid' => $item->id, 'userid' => $id];
        $registro = $DB->get_record_sql('SELECT * FROM {grade_grades} WHERE itemid = ? AND userid = ? FOR UPDATE',
            [$item->id, $id]);
        $nota = new \grade_grade($registro ?: $destino, false);
        $nota->grade_item = $item;
        $cierre = $nota->get_locktime();
        if ($nota->is_hidden() || $nota->is_locked() || $nota->is_excluded() || $nota->is_overridden()
                || ($cierre && $cierre <= time())) {
            return 'bloqueada';
        }
        $actual = $nota->finalgrade === null ? null : (float)$nota->finalgrade;
        $nueva = (float)$n['nota'];
        $anterior = (float)$n['anterior'] === -1.0 ? null : (float)$n['anterior'];
        if ($actual === $nueva) {
            return 'igual';
        }
        if ($actual !== $anterior || ($registro && $registro->usermodified && (int)$registro->usermodified !== (int)$USER->id)) {
            return 'conflicto';
        }
        // Escribir por la API de Moodle para respetar el historial y los eventos. Conservar el feedback.
        self::exigir($item->update_final_grade($id, $nueva, self::FUENTE));
        $persistida = $DB->get_field('grade_grades', 'finalgrade', $destino, MUST_EXIST);
        self::exigir($persistida !== null && (float)$persistida === $nueva);
        return $actual === null ? 'creada' : 'actualizada';
    }
}
