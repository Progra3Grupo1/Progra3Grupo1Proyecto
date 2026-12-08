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

        if (!flock($v_archivo, LOCK_EX)) {
            fclose($v_archivo);
            throw new Exception('No se pudo bloquear el archivo de reservas.');
        }

        $v_texto = stream_get_contents($v_archivo);
        $v_reservas = json_decode($v_texto, true);
        if (!is_array($v_reservas)) {
            if (trim($v_texto) !== '') {
                flock($v_archivo, LOCK_UN);
                fclose($v_archivo);
                throw new Exception('El archivo de reservas no contiene JSON válido.');
            }
            $v_reservas = array();
        }

        // Comprobamos disponibilidad mientras el archivo está bloqueado.
        foreach ($v_reservas as $v_existente) {
            $v_estado = strtolower($v_existente['estado'] ?? '');
            if ($v_estado !== 'cancelada' &&
                $v_existente['habitacionId'] === $v_datos_reserva['habitacionId'] &&
                $v_datos_reserva['llegada'] < $v_existente['salida'] &&
                $v_datos_reserva['salida'] > $v_existente['llegada']) {
                flock($v_archivo, LOCK_UN);
                fclose($v_archivo);
                return null;
            }
        }

        $v_numero = self::PRIMER_NUMERO + count($v_reservas);
        $v_reserva = array();
        $v_reserva['id'] = 'R-' . $v_numero;
        $v_reserva['estado'] = 'Confirmada';
        $v_reserva['creada'] = date('c');
        foreach ($v_datos_reserva as $v_campo => $v_valor) {
            $v_reserva[$v_campo] = $v_valor;
        }

        $v_reservas[] = $v_reserva;

        $v_json = json_encode($v_reservas, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        if ($v_json === false || !ftruncate($v_archivo, 0) || !rewind($v_archivo) ||
            fwrite($v_archivo, $v_json) !== strlen($v_json) || !fflush($v_archivo)) {
            flock($v_archivo, LOCK_UN);
            fclose($v_archivo);
            throw new Exception('No se pudo guardar la reserva.');
        }

        flock($v_archivo, LOCK_UN);
        fclose($v_archivo);

        return $v_reserva;
    }
}
