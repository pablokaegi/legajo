<?php
defined('MOODLE_INTERNAL') || die();

$capabilities = [
    'local/legajonotas:publicar' => [
        'riskbitmask' => RISK_PERSONAL,
        'captype' => 'write',
        'contextlevel' => CONTEXT_COURSE,
        'archetypes' => [],
    ],
];
