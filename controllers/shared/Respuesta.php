<?php
class Respuesta
{
    public static function f_responder($v_estado, $v_contenido)
    {
        http_response_code($v_estado);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($v_contenido, JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function f_responder_ok($v_datos, $v_estado = 200)
    {
        $v_contenido = array();
        $v_contenido['ok'] = true;
        $v_contenido['data'] = $v_datos;
        $v_contenido['error'] = null;

        self::f_responder($v_estado, $v_contenido);
    }

    public static function f_responder_error($v_estado, $v_codigo, $v_mensaje)
    {
        $v_error = array();
        $v_error['code'] = $v_codigo;
        $v_error['message'] = $v_mensaje;

        $v_contenido = array();
        $v_contenido['ok'] = false;
        $v_contenido['data'] = null;
        $v_contenido['error'] = $v_error;

        self::f_responder($v_estado, $v_contenido);
    }
}
