<?php
require_once __DIR__ . '/shared/AlmacenJson.php';

class Usuario
{
    public static function f_autenticar($v_nombre_usuario, $v_contrasena)
    {
        $v_usuarios = AlmacenJson::f_leer('usuarios');

        foreach ($v_usuarios as $v_usuario) {
            if ($v_usuario['usuario'] === $v_nombre_usuario && $v_usuario['password'] === $v_contrasena) {
                $v_datos = array();
                $v_datos['codigo'] = $v_usuario['codigo'];
                $v_datos['usuario'] = $v_usuario['usuario'];
                $v_datos['nombre'] = $v_usuario['nombre'];
                $v_datos['rol'] = $v_usuario['rol'];
                return $v_datos;
            }
        }

        return null;
    }

    public static function f_buscar_por_codigo($v_codigo)
    {
        if ($v_codigo === '') {
            return null;
        }

        $v_usuarios = AlmacenJson::f_leer('usuarios');

        foreach ($v_usuarios as $v_usuario) {
            if ($v_usuario['codigo'] === $v_codigo) {
                return $v_usuario;
            }
        }

        return null;
    }
}
