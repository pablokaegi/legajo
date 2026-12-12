<?php
defined('MOODLE_INTERNAL') || die();

$functions = [
    'local_legajonotas_publicar' => [
        'classname' => 'local_legajonotas\external\notas',
        'methodname' => 'publicar',
        'description' => 'Publish one Alere assessment to the authorised demo course.',
        'type' => 'write',
        'capabilities' => 'local/legajonotas:publicar',
    ],
];
