<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Evento.php';

Peticion::f_exigir_metodo('GET');
Peticion::f_exigir_codigo();

$v_eventos = Evento::f_obtener_todos();
Respuesta::f_responder_ok($v_eventos);
