<?php
class AlmacenJson
{
    public static function f_obtener_ruta($v_nombre_archivo)
    {
        return __DIR__ . '/../data/' . $v_nombre_archivo . '.json';
    }

    public static function f_leer($v_nombre_archivo)
    {
        $v_ruta = self::f_obtener_ruta($v_nombre_archivo);

        if (!is_file($v_ruta)) {
            throw new Exception('No existe el archivo ' . $v_ruta);
        }

        $v_texto = file_get_contents($v_ruta);
        $v_datos = json_decode($v_texto, true);

        if (!is_array($v_datos)) {
            throw new Exception('El JSON no es válido en ' . $v_ruta);
        }

        return $v_datos;
    }
}
