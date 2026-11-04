<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Servicio.php';

Peticion::f_exigir_metodo('GET');

$v_servicios = Servicio::f_obtener_todos();
Respuesta::f_responder_ok($v_servicios);
