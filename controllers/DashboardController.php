<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Estadistica.php';

Peticion::f_exigir_metodo('GET');
Peticion::f_exigir_codigo();

$v_resumen = Estadistica::f_obtener_resumen();
Respuesta::f_responder_ok($v_resumen);
