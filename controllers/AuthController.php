<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Usuario.php';

Peticion::f_exigir_metodo('POST');

$v_cuerpo = Peticion::f_leer_cuerpo();

$v_nombre_usuario = '';
$v_contrasena = '';

if ($v_cuerpo !== null) {
    if (isset($v_cuerpo['usuario']) && is_string($v_cuerpo['usuario'])) {
        $v_nombre_usuario = trim($v_cuerpo['usuario']);
    }
    if (isset($v_cuerpo['password']) && is_string($v_cuerpo['password'])) {
        $v_contrasena = $v_cuerpo['password'];
    }
}

if ($v_nombre_usuario === '' || $v_contrasena === '') {
    Respuesta::f_responder_error(400, 'VALIDATION', 'Ingrese usuario y contraseña.');
}

$v_datos_usuario = Usuario::f_autenticar($v_nombre_usuario, $v_contrasena);

if ($v_datos_usuario === null) {
    Respuesta::f_responder_error(401, 'INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos.');
}

$v_datos_respuesta = array();
$v_datos_respuesta['codigo'] = $v_datos_usuario['codigo'];
$v_datos_respuesta['usuario'] = $v_datos_usuario['usuario'];
$v_datos_respuesta['nombre'] = $v_datos_usuario['nombre'];
$v_datos_respuesta['rol'] = $v_datos_usuario['rol'];

Respuesta::f_responder_ok($v_datos_respuesta);
