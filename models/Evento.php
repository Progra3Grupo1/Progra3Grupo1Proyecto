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

    $v_datos = AlmacenJson::f_leer('estadisticas');
    $v_reservas_ejemplo = $v_datos['reservasEjemplo'] ?? array();

    // Combinar reservas guardadas y reservas de ejemplo
    $v_todas_reservas = array_merge($v_reservas, $v_reservas_ejemplo);

    foreach ($v_todas_reservas as $v_reserva) {

        // Excluir reservas canceladas
        if (strtolower($v_reserva['estado']) === 'cancelada') {
            continue;
        }

        // Obtener nombre del huésped
        $v_nombre = $v_reserva['nombre'] ?? $v_reserva['huesped'] ?? 'Huésped';

        // Obtener nombre de la habitación
        if (isset($v_reserva['habitacion'])) {
            $v_nombre_habitacion = $v_reserva['habitacion'];
        } else {
            $v_habitacion = Habitacion::f_buscar_por_id(
                $v_reserva['habitacionId']
            );

            $v_nombre_habitacion = $v_habitacion !== null
                ? $v_habitacion['nombre']
                : 'Habitación';
        }

        $v_evento = array();

        $v_evento['title'] = $v_nombre . ' - ' . $v_nombre_habitacion;
        $v_evento['start'] = $v_reserva['llegada'];
        $v_evento['end'] = $v_reserva['salida'];

        // Colores según el estado
        $v_estado = strtolower($v_reserva['estado']);

        if ($v_estado === 'confirmada') {
            $v_color = '#198754';
        } elseif ($v_estado === 'pendiente') {
            $v_color = '#ffc107';
        } else {
            $v_color = '#6c757d';
        }

        $v_evento['backgroundColor'] = $v_color;
        $v_evento['borderColor'] = $v_color;
        $v_evento['textColor'] = '#ffffff';

        $v_eventos[] = $v_evento;
    }

    return $v_eventos;
    }
}
