var v_nombre_aplicacion = "Hotel Grupo 1";
var v_url_api = "../controllers";
var v_tiempo_espera_milisegundos = 8000;

(function () {
  var v_enlaces = [
    { pagina: "home", ruta: "index.html", texto: "Inicio" },
    { pagina: "servicios", ruta: "servicios.html", texto: "Servicios" },
    { pagina: "habitaciones", ruta: "habitaciones.html", texto: "Habitaciones" },
    { pagina: "reservas", ruta: "reservas.html", texto: "Reservas" },
    { pagina: "ubicacion", ruta: "ubicacion.html", texto: "Ubicación" }
  ];

  function f_hay_sesion() {
    try { return !!sessionStorage.getItem("session"); } catch (v_error) { return false; }
  }

  function f_dibujar_menu(v_pagina_actual) {
    var v_elementos_menu = "";
    for (var v_indice = 0; v_indice < v_enlaces.length; v_indice++) {
      v_elementos_menu += '<li class="nav-item"><a class="nav-link' + (v_enlaces[v_indice].pagina === v_pagina_actual ? " active" : "") +
        '" href="' + v_enlaces[v_indice].ruta + '">' + v_enlaces[v_indice].texto + "</a></li>";
    }

    var v_acceso = f_hay_sesion()
      ? '<li class="nav-item"><a class="nav-link' + (v_pagina_actual === "dashboard" ? " active" : "") + '" href="dashboard.html">Dashboard</a></li>' +
        '<li class="nav-item"><a class="nav-link" href="#" id="btn-logout">Salir</a></li>'
      : '<li class="nav-item"><a class="nav-link' + (v_pagina_actual === "login" ? " active" : "") + '" href="login.html">Ingresar</a></li>';

    return '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">' +
      '<div class="container">' +
      '<a class="navbar-brand" href="index.html">' + v_nombre_aplicacion + "</a>" +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Menú">' +
      '<span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">' + v_elementos_menu + v_acceso + "</ul></div>" +
      "</div></nav>";
  }

  function f_dibujar_pie() {
    return '<div class="container py-4 text-center">' +
      "<p class=\"mb-1\">&copy; " + new Date().getFullYear() + " " + v_nombre_aplicacion + " · Proyecto final Programación 3 · UTC</p>" +
      '<small class="text-muted">Sitio ficticio con fines académicos</small></div>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var v_pagina_actual = document.body.dataset.page;
    document.getElementById("app-header").innerHTML = f_dibujar_menu(v_pagina_actual);
    document.getElementById("app-footer").innerHTML = f_dibujar_pie();

    document.addEventListener("click", function (v_evento) {
      if (v_evento.target.id === "btn-logout") {
        v_evento.preventDefault();
        sessionStorage.removeItem("session");
        window.location.href = "index.html";
      }
    });
  });
})();

var v_api = (function () {
  function f_crear_fallo(v_codigo, v_mensaje) {
    return { ok: false, data: null, error: { code: v_codigo, message: v_mensaje } };
  }

  function f_solicitar(v_metodo, v_ruta, v_cuerpo) {
    return new Promise(function (v_resolver) {
      $.ajax({
        url: v_url_api + v_ruta,
        method: v_metodo,
        data: v_cuerpo ? JSON.stringify(v_cuerpo) : undefined,
        contentType: "application/json",
        dataType: "json",
        timeout: v_tiempo_espera_milisegundos
      }).done(function (v_respuesta) {
        v_resolver(v_respuesta);
      }).fail(function (v_peticion) {
        var v_respuesta = v_peticion.responseJSON;
        v_resolver(v_respuesta && v_respuesta.error ? v_respuesta : f_crear_fallo("NETWORK", "No se pudo conectar con el servidor. ¿Está Apache iniciado en XAMPP?"));
      });
    });
  }

  return {
    f_obtener_habitaciones: function () { return f_solicitar("GET", "/HabitacionesController.php"); },
    f_crear_reserva: function (v_datos_reserva) { return f_solicitar("POST", "/ReservasController.php", v_datos_reserva); }
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  var v_formulario = document.getElementById("form-reserva");
  var v_mensaje = document.getElementById("mensaje-reserva");
  var v_campo_nombre = document.getElementById("nombre");
  var v_campo_correo = document.getElementById("correo");
  var v_campo_telefono = document.getElementById("telefono");
  var v_campo_habitacion = document.getElementById("habitacion");
  var v_campo_llegada = document.getElementById("llegada");
  var v_campo_salida = document.getElementById("salida");
  var v_campo_huespedes = document.getElementById("huespedes");
  var v_reserva_confirmada = null;
  var v_modal = new bootstrap.Modal(document.getElementById("modal-reserva"));
  var v_boton_enviar = v_formulario.querySelector('button[type="submit"]');
  var v_hoy = new Date();
  var v_anio = v_hoy.getFullYear();
  var v_mes = String(v_hoy.getMonth() + 1).padStart(2, "0");
  var v_dia = String(v_hoy.getDate()).padStart(2, "0");
  var v_fecha_hoy = v_anio + "-" + v_mes + "-" + v_dia;

  v_campo_llegada.min = v_fecha_hoy;
  v_campo_salida.min = v_fecha_hoy;

  v_api.f_obtener_habitaciones().then(function (v_respuesta) {
    if (!v_respuesta.ok) { v_mensaje.innerHTML = '<div class="alert alert-danger">' + v_respuesta.error.message + "</div>"; return; }
    v_campo_habitacion.insertAdjacentHTML("beforeend", v_respuesta.data.map(function (v_habitacion) {
      return '<option value="' + v_habitacion.id + '">' + v_habitacion.nombre + " ($" + v_habitacion.precioNoche + "/noche)</option>";
    }).join(""));
    var v_habitacion_preseleccionada = new URLSearchParams(window.location.search).get("habitacion");
    if (v_habitacion_preseleccionada) { v_campo_habitacion.value = v_habitacion_preseleccionada; }
  });

  v_campo_telefono.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
  });

  function f_validar() {
    var v_errores = [];
    if (v_campo_nombre.value.trim().length < 3) { v_errores.push("El nombre debe tener al menos 3 caracteres."); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v_campo_correo.value)) { v_errores.push("Ingrese un correo válido."); }
    if (!/^\d{8}$/.test(v_campo_telefono.value)) { v_errores.push("El teléfono debe tener 8 dígitos, solo números."); }
    if (!v_campo_habitacion.value) { v_errores.push("Seleccione una habitación."); }
    if (!v_campo_llegada.value || !v_campo_salida.value) {
      v_errores.push("Indique las fechas de llegada y salida.");
    } else if (v_campo_salida.value <= v_campo_llegada.value) {
      v_errores.push("La salida debe ser posterior a la llegada.");
    }
    return v_errores;
  }

  function f_moneda(v_valor) {
    return "$" + Number(v_valor).toFixed(2);
  }

  function f_mostrar_reserva(v_reserva) {
    var v_datos = {
      codigo: v_reserva.id, estado: v_reserva.estado, nombre: v_reserva.nombre,
      habitacion: v_reserva.habitacionNombre, llegada: v_reserva.llegada,
      salida: v_reserva.salida, huespedes: v_reserva.huespedes,
      precio: f_moneda(v_reserva.precioNoche), noches: v_reserva.noches,
      total: f_moneda(v_reserva.total)
    };
    for (var v_campo in v_datos) {
      document.getElementById("resumen-" + v_campo).textContent = v_datos[v_campo];
    }
    document.getElementById("error-descarga").textContent = "";
    v_modal.show();
  }

  document.getElementById("descargar-txt").addEventListener("click", function () {
    if (!v_reserva_confirmada) { return; }

    var v_r = v_reserva_confirmada;
    var v_texto = "HOTEL GRUPO 1 - RESERVA CONFIRMADA\r\n\r\n" +
      "Código: " + v_r.id + "\r\n" +
      "Estado: " + v_r.estado + "\r\n" +
      "Huésped: " + v_r.nombre + "\r\n" +
      "Habitación: " + v_r.habitacionNombre + "\r\n" +
      "Llegada: " + v_r.llegada + "\r\n" +
      "Salida: " + v_r.salida + "\r\n" +
      "Huéspedes: " + v_r.huespedes + "\r\n" +
      "Precio por noche: " + f_moneda(v_r.precioNoche) + "\r\n" +
      "Noches: " + v_r.noches + "\r\n" +
      "Total estimado: " + f_moneda(v_r.total) + "\r\n\r\n" +
      "No incluye impuestos ni servicios adicionales.";

    // Creamos un archivo de texto y un enlace para descargarlo.
    var v_archivo = new Blob(["\uFEFF", v_texto], { type: "text/plain;charset=utf-8" });
    var v_enlace = document.createElement("a");
    v_enlace.href = URL.createObjectURL(v_archivo);
    v_enlace.download = "reserva-" + v_r.id + ".txt";
    v_enlace.click();
    URL.revokeObjectURL(v_enlace.href);
  });

  v_formulario.addEventListener("submit", function (v_evento) {
    v_evento.preventDefault();
    var v_errores = f_validar();
    if (v_errores.length) {
      v_mensaje.innerHTML = '<div class="alert alert-warning"><ul class="mb-0">' +
        v_errores.map(function (v_error) { return "<li>" + v_error + "</li>"; }).join("") + "</ul></div>";
      return;
    }

    v_boton_enviar.disabled = true;
    v_mensaje.innerHTML = '<div class="alert alert-info">Enviando reserva…</div>';
    v_api.f_crear_reserva({
      nombre: v_campo_nombre.value.trim(),
      correo: v_campo_correo.value,
      telefono: v_campo_telefono.value,
      habitacionId: v_campo_habitacion.value,
      llegada: v_campo_llegada.value,
      salida: v_campo_salida.value,
      huespedes: Number(v_campo_huespedes.value)
    }).then(function (v_respuesta) {
      v_boton_enviar.disabled = false;
      if (v_respuesta.ok) {
        v_reserva_confirmada = v_respuesta.data;
        v_mensaje.textContent = "Reserva confirmada. Código: " + v_reserva_confirmada.id;
        f_mostrar_reserva(v_reserva_confirmada);
        v_formulario.reset();
      } else {
        v_mensaje.innerHTML = '<div class="alert alert-danger">' + v_respuesta.error.message + "</div>";
      }
    });
  });
});
