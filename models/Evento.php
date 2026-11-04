<?php
require_once __DIR__ . '/shared/AlmacenJson.php';
require_once __DIR__ . '/Reserva.php';
require_once __DIR__ . '/Habitacion.php';

class Evento
{
    public static function f_obtener_todos()
    {
        $v_eventos = AlmacenJson::f_leer('eventos');
        $v_reservas = Reserva::f_obtener_todas();

        foreach ($v_reservas as $v_reserva) {
            $v_nombre_habitacion = $v_reserva['habitacionId'];
            $v_habitacion = Habitacion::f_buscar_por_id($v_reserva['habitacionId']);
            if ($v_habitacion !== null) {
                $v_nombre_habitacion = $v_habitacion['nombre'];
            }

            $v_evento = array();
            $v_evento['title'] = $v_reserva['nombre'] . ' · ' . $v_nombre_habitacion;
            $v_evento['start'] = $v_reserva['llegada'];
            $v_evento['end'] = $v_reserva['salida'];
            $v_eventos[] = $v_evento;
        }

        return $v_eventos;
    }
}
