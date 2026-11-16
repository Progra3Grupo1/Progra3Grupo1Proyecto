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

  function f_crear_encabezados() {
    var v_encabezados = {};
    try {
      var v_sesion = JSON.parse(sessionStorage.getItem("session"));
      if (v_sesion && v_sesion.codigo) { v_encabezados["X-Codigo"] = v_sesion.codigo; }
    } catch (v_error) {}
    return v_encabezados;
  }

  function f_solicitar(v_metodo, v_ruta, v_cuerpo) {
    return new Promise(function (v_resolver) {
      $.ajax({
        url: v_url_api + v_ruta,
        method: v_metodo,
        data: v_cuerpo ? JSON.stringify(v_cuerpo) : undefined,
        contentType: "application/json",
        dataType: "json",
        headers: f_crear_encabezados(),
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
    f_obtener_estadisticas: function () { return f_solicitar("GET", "/DashboardController.php"); },
    f_obtener_eventos: function () { return f_solicitar("GET", "/CalendarioController.php"); }
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  var v_sesion = null;
  try { v_sesion = JSON.parse(sessionStorage.getItem("session")); } catch (v_error) {}
  if (!v_sesion) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("saludo").textContent = "Bienvenido, " + v_sesion.nombre;

  v_api.f_obtener_estadisticas().then(function (v_respuesta) {
    if (!v_respuesta.ok && v_respuesta.error.code === "UNAUTHORIZED") {
      sessionStorage.removeItem("session");
      window.location.href = "login.html";
      return;
    }
    if (!v_respuesta.ok) {
      var v_mensaje_error = document.getElementById("error-dashboard");
      v_mensaje_error.classList.remove("d-none");
      v_mensaje_error.textContent = v_respuesta.error.message;
      return;
    }
    var v_estadisticas = v_respuesta.data;

    new Chart(document.getElementById("grafico-ocupacion"), {
      type: "line",
      data: {
        labels: v_estadisticas.ocupacionMensual.labels,
        datasets: [{ label: "Ocupación (%)", data: v_estadisticas.ocupacionMensual.valores, borderColor: "#1b4965", backgroundColor: "rgba(27,73,101,.15)", fill: true, tension: .3 }]
      },
      options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
    });

    new Chart(document.getElementById("grafico-tipos"), {
      type: "doughnut",
      data: {
        labels: v_estadisticas.tiposReserva.labels,
        datasets: [{ data: v_estadisticas.tiposReserva.valores, backgroundColor: ["#1b4965", "#e9a23b", "#5fa8d3"] }]
      },
      options: { maintainAspectRatio: false }
    });

    $("#tabla-reservas").DataTable({
      data: v_estadisticas.reservasRecientes,
      columns: [
        { data: "id", title: "Código" },
        { data: "huesped", title: "Huésped" },
        { data: "habitacion", title: "Habitación" },
        { data: "llegada", title: "Llegada" },
        { data: "salida", title: "Salida" },
        { data: "estado", title: "Estado" }
      ],
      language: { url: "assets/lib/datatables/es-ES.json" }
    });
  });

  v_api.f_obtener_eventos().then(function (v_respuesta) {
    if (!v_respuesta.ok) { return; }
    new FullCalendar.Calendar(document.getElementById("calendario"), {
      initialView: "dayGridMonth",
      initialDate: "2026-11-01",
      locale: "es",
      height: "auto",
      events: v_respuesta.data
    }).render();
  });
});
