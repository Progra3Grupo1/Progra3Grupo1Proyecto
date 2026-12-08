<?php
require_once __DIR__ . '/shared/Peticion.php';
require_once __DIR__ . '/shared/Respuesta.php';
require_once __DIR__ . '/../models/Habitacion.php';
require_once __DIR__ . '/../models/Reserva.php';

Peticion::f_exigir_metodo('POST');

function f_leer_texto($v_cuerpo, $v_campo)
{
    if (isset($v_cuerpo[$v_campo]) && is_string($v_cuerpo[$v_campo])) {
        return trim($v_cuerpo[$v_campo]);
    }

    return '';
}

function f_fecha_valida($v_fecha)
{
    $v_fecha_convertida = DateTime::createFromFormat('Y-m-d', $v_fecha);

    if ($v_fecha_convertida === false) {
        return false;
    }

    if ($v_fecha_convertida->format('Y-m-d') !== $v_fecha) {
        return false;
    }

    return true;
}

$v_cuerpo = Peticion::f_leer_cuerpo();
if ($v_cuerpo === null) {
    Respuesta::f_responder_error(400, 'VALIDATION', 'El cuerpo de la petición debe ser un JSON válido.');
}

$v_nombre = f_leer_texto($v_cuerpo, 'nombre');
$v_correo = f_leer_texto($v_cuerpo, 'correo');
$v_telefono = f_leer_texto($v_cuerpo, 'telefono');
$v_identificador_habitacion = f_leer_texto($v_cuerpo, 'habitacionId');
$v_fecha_llegada = f_leer_texto($v_cuerpo, 'llegada');
$v_fecha_salida = f_leer_texto($v_cuerpo, 'salida');

$v_cantidad_huespedes = 0;
if (isset($v_cuerpo['huespedes']) && is_int($v_cuerpo['huespedes'])) {
    $v_cantidad_huespedes = $v_cuerpo['huespedes'];
}

$v_errores = array();

if (mb_strlen($v_nombre) < 3) {
    $v_errores[] = 'El nombre debe tener al menos 3 caracteres.';
}

if (!filter_var($v_correo, FILTER_VALIDATE_EMAIL)) {
    $v_errores[] = 'El correo no es válido.';
}

if (!preg_match('/^\d{8}$/', $v_telefono)) {
    $v_errores[] = 'El teléfono debe tener 8 dígitos.';
}

$v_habitacion = Habitacion::f_buscar_por_id($v_identificador_habitacion);
if ($v_habitacion === null) {
    $v_errores[] = 'La habitación seleccionada no existe.';
} elseif ($v_cantidad_huespedes < 1 || $v_cantidad_huespedes > $v_habitacion['capacidad']) {
    $v_errores[] = 'La habitación admite entre 1 y ' . $v_habitacion['capacidad'] . ' huéspedes.';
}

$v_fecha_hoy = date('Y-m-d');
if (!f_fecha_valida($v_fecha_llegada) || !f_fecha_valida($v_fecha_salida)) {
    $v_errores[] = 'Las fechas deben tener el formato AAAA-MM-DD.';
} elseif ($v_fecha_llegada < $v_fecha_hoy) {
    $v_errores[] = 'La fecha de llegada no puede ser anterior a hoy.';
} elseif ($v_fecha_salida <= $v_fecha_llegada) {
    $v_errores[] = 'La salida debe ser posterior a la llegada.';
}

if (count($v_errores) > 0) {
    $v_mensaje_errores = implode(' ', $v_errores);
    Respuesta::f_responder_error(400, 'VALIDATION', $v_mensaje_errores);
}

$v_datos_reserva = array();
$v_datos_reserva['nombre'] = $v_nombre;
$v_datos_reserva['correo'] = $v_correo;
$v_datos_reserva['telefono'] = $v_telefono;
$v_datos_reserva['habitacionId'] = $v_identificador_habitacion;
$v_datos_reserva['llegada'] = $v_fecha_llegada;
$v_datos_reserva['salida'] = $v_fecha_salida;
$v_datos_reserva['huespedes'] = $v_cantidad_huespedes;

// El precio y las noches se calculan en el servidor.
$v_llegada = new DateTime($v_fecha_llegada);
$v_salida = new DateTime($v_fecha_salida);
$v_noches = $v_llegada->diff($v_salida)->days;
$v_datos_reserva['habitacionNombre'] = $v_habitacion['nombre'];
$v_datos_reserva['precioNoche'] = $v_habitacion['precioNoche'];
$v_datos_reserva['noches'] = $v_noches;
$v_datos_reserva['total'] = $v_habitacion['precioNoche'] * $v_noches;

$v_reserva_creada = Reserva::f_crear($v_datos_reserva);
if ($v_reserva_creada === null) {
    Respuesta::f_responder_error(409, 'NO_DISPONIBLE', 'La habitación no está disponible para esas fechas.');
}

Respuesta::f_responder_ok($v_reserva_creada, 201);
