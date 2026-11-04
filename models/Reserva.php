<?php
require_once __DIR__ . '/shared/AlmacenJson.php';

class Reserva
{
    const PRIMER_NUMERO = 1006;

    public static function f_obtener_todas()
    {
        $v_ruta = AlmacenJson::f_obtener_ruta('reservas');

        if (!is_file($v_ruta)) {
            return array();
        }

        $v_texto = file_get_contents($v_ruta);
        $v_reservas = json_decode($v_texto, true);

        if (!is_array($v_reservas)) {
            return array();
        }

        return $v_reservas;
    }

    public static function f_crear($v_datos_reserva)
    {
        $v_ruta = AlmacenJson::f_obtener_ruta('reservas');

        $v_archivo = fopen($v_ruta, 'c+');
        if ($v_archivo === false) {
            throw new Exception('No se pudo abrir el archivo ' . $v_ruta);
        }

        flock($v_archivo, LOCK_EX);

        $v_texto = stream_get_contents($v_archivo);
        $v_reservas = json_decode($v_texto, true);
        if (!is_array($v_reservas)) {
            $v_reservas = array();
        }

        $v_numero = self::PRIMER_NUMERO + count($v_reservas);
        $v_reserva = array();
        $v_reserva['id'] = 'R-' . $v_numero;
        $v_reserva['estado'] = 'Pendiente';
        $v_reserva['creada'] = date('c');
        foreach ($v_datos_reserva as $v_campo => $v_valor) {
            $v_reserva[$v_campo] = $v_valor;
        }

        $v_reservas[] = $v_reserva;

        ftruncate($v_archivo, 0);
        rewind($v_archivo);
        fwrite($v_archivo, json_encode($v_reservas, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

        flock($v_archivo, LOCK_UN);
        fclose($v_archivo);

        return $v_reserva;
    }
}
