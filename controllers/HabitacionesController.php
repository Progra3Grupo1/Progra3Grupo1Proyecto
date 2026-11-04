<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Habitacion.php';

Peticion::f_exigir_metodo('GET');

$v_habitaciones = Habitacion::f_obtener_todas();
Respuesta::f_responder_ok($v_habitaciones);
