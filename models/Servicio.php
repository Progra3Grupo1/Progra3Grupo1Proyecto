<?php
require_once __DIR__ . '/shared/AlmacenJson.php';

class Servicio
{
    public static function f_obtener_todos()
    {
        return AlmacenJson::f_leer('servicios');
    }
}
