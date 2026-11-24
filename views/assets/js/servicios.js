// Datos generales de la aplicación
var v_nombre_aplicacion = "Hotel Grupo 1";
var v_url_api = "../controllers";
var v_tiempo_espera_milisegundos = 8000;

(function () {
  // Enlaces del menú principal
  var v_enlaces = [
    { pagina: "home", ruta: "index.html", texto: "Inicio" },
    { pagina: "servicios", ruta: "servicios.html", texto: "Servicios" },
    { pagina: "habitaciones", ruta: "habitaciones.html", texto: "Habitaciones" },
    { pagina: "reservas", ruta: "reservas.html", texto: "Reservas" },
    { pagina: "ubicacion", ruta: "ubicacion.html", texto: "Ubicación" }
  ];

  // Verifica si existe una sesión iniciada
  function f_hay_sesion() {
    try { return !!sessionStorage.getItem("session"); } catch (v_error) { return false; }
  }

  // Crea el menú de navegación
  function f_dibujar_menu(v_pagina_actual) {
    var v_elementos_menu = "";

    for (var v_indice = 0; v_indice < v_enlaces.length; v_indice++) {
      v_elementos_menu += '<li class="nav-item"><a class="nav-link' +
        (v_enlaces[v_indice].pagina === v_pagina_actual ? " active" : "") +
        '" href="' + v_enlaces[v_indice].ruta + '">' +
        v_enlaces[v_indice].texto + "</a></li>";
    }

    // Muestra Dashboard y Salir si hay sesión, o Ingresar si no hay sesión
    var v_acceso = f_hay_sesion()
      ? '<li class="nav-item"><a class="nav-link' +
        (v_pagina_actual === "dashboard" ? " active" : "") +
        '" href="dashboard.html">Dashboard</a></li>' +
        '<li class="nav-item"><a class="nav-link" href="#" id="btn-logout">Salir</a></li>'
      : '<li class="nav-item"><a class="nav-link' +
        (v_pagina_actual === "login" ? " active" : "") +
        '" href="login.html">Ingresar</a></li>';

    // Estructura del menú con Bootstrap
    return '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">' +
      '<div class="container">' +
      '<a class="navbar-brand" href="index.html">' + v_nombre_aplicacion + "</a>" +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Menú">' +
      '<span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">' +
      v_elementos_menu + v_acceso +
      "</ul></div>" +
      "</div></nav>";
  }

  // Crea el pie de página
  function f_dibujar_pie() {
    return '<div class="container py-4 text-center">' +
      "<p class=\"mb-1\">&copy; " + new Date().getFullYear() + " " +
      v_nombre_aplicacion +
      " · Proyecto final Programación 3 · UTC</p>" +
      '<small class="text-muted">Sitio ficticio con fines académicos</small></div>';
  }

  // Carga el menú y el pie de página
  document.addEventListener("DOMContentLoaded", function () {
    var v_pagina_actual = document.body.dataset.page;

    document.getElementById("app-header").innerHTML =
      f_dibujar_menu(v_pagina_actual);

    document.getElementById("app-footer").innerHTML =
      f_dibujar_pie();

    // Cierra la sesión
    document.addEventListener("click", function (v_evento) {
      if (v_evento.target.id === "btn-logout") {
        v_evento.preventDefault();
        sessionStorage.removeItem("session");
        window.location.href = "index.html";
      }
    });
  });
})();


// Funciones para comunicarse con los controladores
var v_api = (function () {

  // Crea una respuesta en caso de error
  function f_crear_fallo(v_codigo, v_mensaje) {
    return {
      ok: false,
      data: null,
      error: {
        code: v_codigo,
        message: v_mensaje
      }
    };
  }

  // Realiza solicitudes AJAX al servidor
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

        v_resolver(
          v_respuesta && v_respuesta.error
            ? v_respuesta
            : f_crear_fallo(
                "NETWORK",
                "No se pudo conectar con el servidor. ¿Está Apache iniciado en XAMPP?"
              )
        );
      });
    });
  }

  // Obtiene los servicios desde ServiciosController.php
  return {
    f_obtener_servicios: function () {
      return f_solicitar("GET", "/ServiciosController.php");
    }
  };
})();


// Carga las tarjetas de servicios
document.addEventListener("DOMContentLoaded", function () {
  var v_lista_servicios = document.getElementById("lista-servicios");

  v_api.f_obtener_servicios().then(function (v_respuesta) {

    // Muestra un mensaje si ocurre un error
    if (!v_respuesta.ok) {
      v_lista_servicios.innerHTML =
        '<div class="alert alert-danger">' +
        v_respuesta.error.message +
        "</div>";

      return;
    }

    // Crea una tarjeta para cada servicio
    v_lista_servicios.innerHTML = v_respuesta.data.map(function (v_servicio) {

      return '<div class="col-md-6 col-lg-3">' +

        // Tarjeta con línea amarilla en la parte superior
        '<article class="card h-100 border-top border-warning border-3 shadow-sm">' +

        // Imagen del servicio
        '<img class="card-img-top" src="' +
        v_servicio.imagen +
        '" alt="' +
        v_servicio.nombre +
        '">' +

        // Nombre y descripción del servicio
        '<div class="card-body"><h2 class="h5">' +
        v_servicio.nombre +
        "</h2>" +

        '<p class="mb-0">' +
        v_servicio.descripcion +
        "</p></div></article></div>";

    }).join("");
  });
});