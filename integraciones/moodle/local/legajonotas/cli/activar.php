<?php
// CLI exclusivo de la demo dedicada de Alere. No genera ni lee el valor de ningún token.
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    exit(1);
}
define('CLI_SCRIPT', true);
ini_set('zend.exception_ignore_args', '1');
ini_set('display_errors', '0');
umask(0077);

function alere_verificar(bool $ok, string $etapa): void {
    if (!$ok) {
        throw new LogicException($etapa);
    }
}

try {
    alere_verificar($argc === 2 && in_array($argv[1], ['--activar', '--verificar'], true), 'argumentos');
    $activar = $argv[1] === '--activar';
    $base = dirname(__DIR__, 5);
    $privado = $base.'/privado/config.json';
    alere_verificar(is_file($privado) && !is_link($privado)
        && (DIRECTORY_SEPARATOR !== '/' || (fileperms($privado) & 0077) === 0), 'configuración privada');
    $destino = json_decode(file_get_contents($privado), true, 16, JSON_THROW_ON_ERROR);
    alere_verificar($destino['origen'] === 'https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud'
        && !str_starts_with(strtolower($destino['base']), 'roodjhvw_'), 'origen');
    require $base.'/moodle/config.php';
    require_once $CFG->dirroot.'/webservice/lib.php';
    alere_verificar($CFG->wwwroot === $destino['origen'] && $CFG->dbtype === 'mariadb'
        && $CFG->dbhost === $destino['host'] && $CFG->dbuser === $destino['usuario']
        && $DB->get_field_sql('SELECT DATABASE()') === $destino['base']
        && realpath($CFG->dataroot) === realpath($base.'/moodledata')
        && realpath($CFG->dirroot.'/local/legajonotas/cli') === __DIR__, 'instalación');
    $marca = $DB->get_record_sql('SELECT id, sitio FROM alere_demo_owner', [], MUST_EXIST);
    alere_verificar(hash_equals($destino['id'], $marca->id) && $marca->sitio === $destino['origen'], 'propiedad');
    unset($destino, $marca);

    $plugin = 'local_legajonotas';
    $capacidad = 'local/legajonotas:publicar';
    $funcion = 'local_legajonotas_publicar';
    alere_verificar((int)get_config($plugin, 'version') === 2026121200 && (bool)get_capability_info($capacidad)
        && $DB->record_exists('external_functions', ['name' => $funcion, 'component' => $plugin]), 'actualización del complemento');
    $curso = $DB->get_record('course', ['idnumber' => \local_legajonotas\publicacion::CURSO], 'id, visible', MUST_EXIST);
    $ctx = context_course::instance($curso->id);
    alere_verificar($curso->visible && (int)$curso->id > 1
        && (int)$curso->id === (int)get_config('local_legajolibro', 'courseid'), 'curso');
    $usuario = $DB->get_record('user', ['username' => 'alere-servicio-oral', 'deleted' => 0,
        'mnethostid' => $CFG->mnet_localhost_id], 'id,idnumber,suspended', MUST_EXIST);
    $rol = $DB->get_record('role', ['shortname' => 'alere_demo_oral'], 'id,description', MUST_EXIST);
    alere_verificar($usuario->idnumber === 'ALERE-DEMO-alere-servicio-oral' && !$usuario->suspended
        && !is_siteadmin($usuario->id) && is_enrolled($ctx, $usuario->id, '', true)
        && $rol->description === 'Servicio técnico del campus de demostración Alere.'
        && $DB->record_exists('role_assignments', ['userid' => $usuario->id, 'roleid' => $rol->id, 'contextid' => $ctx->id])
        && has_capability('mod/assign:grade', $ctx, $usuario->id)
        && !has_capability('moodle/grade:manage', $ctx, $usuario->id)
        && !has_capability('moodle/grade:edit', $ctx, $usuario->id), 'rol técnico');
    $ws = new webservice();
    $servicio = $ws->get_external_service_by_shortname('alere_demo_oral', MUST_EXIST);
    alere_verificar($servicio->enabled && $servicio->restrictedusers && !$servicio->uploadfiles && !$servicio->downloadfiles
        && $servicio->requiredcapability === 'webservice/rest:use', 'servicio de oral');
    $filtro = ['externalserviceid' => $servicio->id];
    $autorizado = $DB->get_record('external_services_users', $filtro, 'id, userid, validuntil', MUST_EXIST);
    $acceso = $DB->get_record('external_tokens', $filtro, 'id, userid, contextid, tokentype, validuntil', MUST_EXIST);
    alere_verificar((int)$autorizado->userid === (int)$usuario->id && (int)$acceso->userid === (int)$usuario->id
        && (!$autorizado->validuntil || $autorizado->validuntil > time())
        && (!$acceso->validuntil || $acceso->validuntil > time())
        && (int)$acceso->tokentype === EXTERNAL_TOKEN_PERMANENT && (int)$acceso->contextid === (int)$ctx->id, 'alcance del servicio');

    $lock = \core\lock\lock_config::get_lock_factory($plugin)->get_lock('curso_'.$curso->id, 5);
    alere_verificar((bool)$lock, 'bloqueo');
    try {
        $permitidas = ['core_enrol_get_enrolled_users', 'mod_assign_get_assignments',
            'mod_assign_get_submission_status', 'mod_assign_save_grade', 'gradereport_user_get_grade_items'];
        $actuales = $DB->get_fieldset_select('external_services_functions', 'functionname', 'externalserviceid = ?', [$servicio->id]);
        $previa = in_array($funcion, $actuales, true);
        alere_verificar(!array_diff($permitidas, $actuales) && !array_diff($actuales, [...$permitidas, $funcion])
            && $DB->count_records('external_services_functions', ['functionname' => $funcion]) === (int)$previa, 'funciones');
        $permisos = $DB->get_records('role_capabilities', ['capability' => $capacidad]);
        foreach ($permisos as $permiso) {
            alere_verificar((int)$permiso->contextid === (int)$ctx->id && (int)$permiso->roleid === (int)$rol->id
                && (int)$permiso->permission === CAP_ALLOW, 'alcance de la capacidad');
        }
        $config = ['courseid' => $curso->id, 'userid' => $usuario->id];
        foreach ($config as $clave => $valor) {
            $anterior = get_config($plugin, $clave);
            alere_verificar(($activar && $anterior === false) || (int)$anterior === (int)$valor, 'vínculo de la demo');
        }
        if ($activar) {
            $tx = $DB->start_delegated_transaction();
            try {
                foreach ($config as $clave => $valor) {
                    if (get_config($plugin, $clave) === false) {
                        alere_verificar(set_config($clave, $valor, $plugin), 'configuración');
                    }
                }
                if (!$permisos) {
                    alere_verificar(assign_capability($capacidad, CAP_ALLOW, $rol->id, $ctx->id), 'capacidad');
                }
                if (!$previa) {
                    $ws->add_external_function_to_service($funcion, $servicio->id);
                }
                $tx->allow_commit();
            } catch (Throwable $e) {
                $tx->rollback(new LogicException('activación'));
            }
        }
        alere_verificar(has_capability($capacidad, $ctx, $usuario->id)
            && $DB->record_exists('external_services_functions', $filtro + ['functionname' => $funcion]), 'activación');
    } finally {
        $lock->release();
    }
    echo "OK · Notas de Legajo habilitadas solo en el servicio de oral de Ciencias.\n";
} catch (Throwable $e) {
    $etapa = get_class($e) === LogicException::class ? $e->getMessage() : 'instalación y permisos de la demo';
    fwrite(STDERR, "No se verificó el complemento. Revisar ".$etapa.".\n");
    exit(1);
}
