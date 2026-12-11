<?php
require_once __DIR__ . '/shared/AlmacenJson.php';
require_once __DIR__ . '/Reserva.php';
require_once __DIR__ . '/Habitacion.php';

class Estadistica
{
        public static function f_obtener_resumen()
    {
        $v_datos = AlmacenJson::f_leer('estadisticas');

        $v_resumen = array();

        $v_resumen['ocupacionMensual'] = $v_datos['ocupacionMensual'];  // Guarda informaciom mensual
        
        $v_resumen['tiposReserva'] = self::f_contar_tipos_reserva(

        $v_datos['reservasEjemplo']
    );

        $v_resumen['reservasRecientes'] = self::f_obtener_reservas_recientes(
            
        $v_datos['reservasEjemplo']
    );

        return $v_resumen;  // Devuelve la informacion a lo anterior
}
    //////////////////////////////////////////////////////////////////////////////////////////////////////////

    private static function f_contar_tipos_reserva($v_reservas_ejemplo) // Utilizar dentro de una clase
    {
        $v_habitaciones = Habitacion::f_obtener_todas();
        $v_reservas = Reserva::f_obtener_todas();
    
        $v_etiquetas = array();    //Puede almacenar nombres
        $v_valores = array();        //Puede almacenar cantidades

        // Recorre todas las habitaciones del hotel.
        // Guarda el nombre y comienza el contador de reservas en cero.
        foreach ($v_habitaciones as $v_habitacion) {
            $v_etiquetas[] = $v_habitacion['nombre'];
            $v_valores[] = 0;
        }

        // Contar reservas de ejemplo

        foreach ($v_reservas_ejemplo as $v_reserva) {
            if (strtolower($v_reserva['estado']) === 'cancelada') {
                continue;
            }

            for ($i = 0; $i < count($v_etiquetas); $i++) {
                if ($v_etiquetas[$i] === $v_reserva['habitacion']) {
                    $v_valores[$i]++;
                }
            }
        }

    ////////////////////////////////////////////////////////////////////////////////////////////////////////

    // Contar reservas guardadas
    
    foreach ($v_reservas as $v_reserva) {
        if (strtolower($v_reserva['estado']) === 'cancelada') {
            continue;
        }

        $v_habitacion = Habitacion::f_buscar_por_id(
            $v_reserva['habitacionId']
        );

        if ($v_habitacion === null) {
            continue;
        }

        for ($i = 0; $i < count($v_etiquetas); $i++) {
            if ($v_etiquetas[$i] === $v_habitacion['nombre']) {
                $v_valores[$i]++;
            }
        }
    }

    return array(
        'labels' => $v_etiquetas,
        'valores' => $v_valores
    );
}


private static function f_obtener_reservas_recientes($v_reservas_ejemplo)
{
    $v_reservas_guardadas = Reserva::f_obtener_todas();
    $v_reservas_invertidas = array_reverse($v_reservas_guardadas);

    $v_lista = array();

    foreach ($v_reservas_invertidas as $v_reserva) {

        $v_nombre_habitacion = $v_reserva['habitacionId'];

        $v_habitacion = Habitacion::f_buscar_por_id(
            $v_reserva['habitacionId']
        );

        if ($v_habitacion !== null) {
            $v_nombre_habitacion = $v_habitacion['nombre'];
        }

        $v_fila = array();
        $v_fila['id'] = $v_reserva['id'];
        $v_fila['huesped'] = $v_reserva['nombre'];
        $v_fila['habitacion'] = $v_nombre_habitacion;
        $v_fila['llegada'] = $v_reserva['llegada'];
        $v_fila['salida'] = $v_reserva['salida'];
        $v_fila['estado'] = $v_reserva['estado'];

        $v_lista[] = $v_fila;
    }

     // Agrego las reservas de ejemplo
    foreach ($v_reservas_ejemplo as $v_reserva_ejemplo) {
        $v_lista[] = $v_reserva_ejemplo;
    }

    return array_slice($v_lista, 0, 10);

    }
}