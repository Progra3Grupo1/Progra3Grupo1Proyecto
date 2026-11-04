<?php
require_once __DIR__ . '/shared/AlmacenJson.php';

class Habitacion
{
    public static function f_obtener_todas()
    {
        return AlmacenJson::f_leer('habitaciones');
    }

    public static function f_buscar_por_id($v_identificador)
    {
        $v_habitaciones = self::f_obtener_todas();

        foreach ($v_habitaciones as $v_habitacion) {
            if ($v_habitacion['id'] === $v_identificador) {
                return $v_habitacion;
            }
        }

        return null;
    }
}
