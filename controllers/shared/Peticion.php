<?php
require_once __DIR__ . '/Respuesta.php';
require_once __DIR__ . '/../../models/Usuario.php';

class Peticion
{
    public static function f_obtener_metodo()
    {
        return strtoupper($_SERVER['REQUEST_METHOD']);
    }

    public static function f_exigir_metodo($v_metodo_esperado)
    {
        $v_metodo_actual = self::f_obtener_metodo();

        if ($v_metodo_actual !== $v_metodo_esperado) {
            Respuesta::f_responder_error(405, 'METHOD_NOT_ALLOWED', 'Método no permitido para este recurso.');
        }
    }

    public static function f_leer_cuerpo()
    {
        $v_texto = file_get_contents('php://input');

        if ($v_texto === false || $v_texto === '') {
            return null;
        }

        $v_cuerpo = json_decode($v_texto, true);

        if (is_array($v_cuerpo)) {
            return $v_cuerpo;
        }

        return null;
    }

    public static function f_leer_codigo()
    {
        if (isset($_SERVER['HTTP_X_CODIGO'])) {
            return trim($_SERVER['HTTP_X_CODIGO']);
        }

        return '';
    }

    public static function f_exigir_codigo()
    {
        $v_codigo = self::f_leer_codigo();
        $v_usuario = Usuario::f_buscar_por_codigo($v_codigo);

        if ($v_usuario === null) {
            Respuesta::f_responder_error(401, 'UNAUTHORIZED', 'Debe iniciar sesión para acceder a este recurso.');
        }

        return $v_usuario;
    }
}
