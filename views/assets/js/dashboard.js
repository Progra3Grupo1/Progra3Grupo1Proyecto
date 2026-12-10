var v_nombre_aplicacion = "Hotel Grupo 1";
var v_url_api = "../controllers";
var v_tiempo_espera_milisegundos = 8000;

(function () {
  var v_enlaces = [
    { pagina: "home", ruta: "index.html", texto: "Inicio" },
    { pagina: "servicios", ruta: "servicios.html", texto: "Servicios" },
    {
      pagina: "habitaciones",
      ruta: "habitaciones.html",
      texto: "Habitaciones",
    },
    { pagina: "reservas", ruta: "reservas.html", texto: "Reservas" },
    { pagina: "ubicacion", ruta: "ubicacion.html", texto: "Ubicación" },
  ];

  function f_hay_sesion() {
    try {
      return !!sessionStorage.getItem("session");
    } catch (v_error) {
      return false;
    }
  }

  function f_dibujar_menu(v_pagina_actual) {
    var v_elementos_menu = "";
    for (var v_indice = 0; v_indice < v_enlaces.length; v_indice++) {
      v_elementos_menu +=
        '<a class="menu-item ' +
        (v_enlaces[v_indice].pagina === v_pagina_actual ? "activo" : "") +
        '" href="' +
        v_enlaces[v_indice].ruta +
        '">' +
        "<span>" +
        v_enlaces[v_indice].texto +
        "</span></a>";
    }

    var v_acceso = f_hay_sesion()
      ? '<a class="menu-item ' +
        (v_pagina_actual === "dashboard" ? "activo" : "") +
        '" href="dashboard.html"><span>Dashboard</span></a>' +
        '<a class="menu-item" href="#" id="btn-logout"><span>Salir</span></a>'
      : '<a class="menu-item" href="login.html"><span>Ingresar</span></a>';

    if (v_pagina_actual === "dashboard") {
      return (
        '<aside class="sidebar-hotel">' +
        '<div class="sidebar-logo">' +
        '<div class="logo-icon"><img src="assets/img/Hotel.png" alt="Hotel" width="65" height="65"></div>' +
        "<h2>Hotel Grupo 1</h2>" +
        '<div class="estrellas">★★★★★</div>' +
        "</div>" +
        '<nav class="sidebar-menu">' +
        '<p class="menu-titulo">ADMINISTRACIÓN</p>' +
        v_acceso +
        v_elementos_menu +
        "</nav>" +
        '<div class="sidebar-footer">' +
        "Sistema de Gestión Hotelera" +
        "</div>" +
        "</aside>"
      );
    }

    return (
      '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">' +
      '<div class="container">' +
      '<a class="navbar-brand" href="index.html">' +
      v_nombre_aplicacion +
      "</a>" +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu">' +
      '<span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="menu">' +
      '<ul class="navbar-nav ms-auto">' +
      v_enlaces
        .map(function (v_enlace) {
          return (
            '<li class="nav-item"><a class="nav-link" href="' +
            v_enlace.ruta +
            '">' +
            v_enlace.texto +
            "</a></li>"
          );
        })
        .join("") +
      "</ul></div></div></nav>"
    );
  }

  function f_dibujar_pie() {
    return (
      '<div class="container py-4 text-center">' +
      '<p class="mb-1">&copy; ' +
      new Date().getFullYear() +
      " " +
      v_nombre_aplicacion +
      " · Proyecto final Programación 3 · UTC</p>" +
      '<small class="text-muted">Sitio ficticio con fines académicos</small></div>'
    );
  }

  document.addEventListener("DOMContentLoaded", function () {
    var v_pagina_actual = document.body.dataset.page;
    document.getElementById("app-header").innerHTML =
      f_dibujar_menu(v_pagina_actual);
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
    return {
      ok: false,
      data: null,
      error: { code: v_codigo, message: v_mensaje },
    };
  }

  function f_crear_encabezados() {
    var v_encabezados = {};
    try {
      var v_sesion = JSON.parse(sessionStorage.getItem("session"));
      if (v_sesion && v_sesion.codigo) {
        v_encabezados["X-Codigo"] = v_sesion.codigo;
      }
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
        timeout: v_tiempo_espera_milisegundos,
      })
        .done(function (v_respuesta) {
          v_resolver(v_respuesta);
        })
        .fail(function (v_peticion) {
          var v_respuesta = v_peticion.responseJSON;
          v_resolver(
            v_respuesta && v_respuesta.error
              ? v_respuesta
              : f_crear_fallo(
                  "NETWORK",
                  "No se pudo conectar con el servidor. ¿Está Apache iniciado en XAMPP?",
                ),
          );
        });
    });
  }

  return {
    f_obtener_estadisticas: function () {
      return f_solicitar("GET", "/DashboardController.php");
    },
    f_obtener_eventos: function () {
      return f_solicitar("GET", "/CalendarioController.php");
    },
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  var v_sesion = null;
  try {
    v_sesion = JSON.parse(sessionStorage.getItem("session"));
  } catch (v_error) {}
  if (!v_sesion) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("saludo").textContent = "Bienvenido al Hotel Grupo 1";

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

    // Inicio de Estadísticas
    var v_estadisticas = v_respuesta.data;

    var v_reservas = v_estadisticas.reservasRecientes || [];

    var v_tipos = v_estadisticas.tiposReserva.labels || [];

    var v_ocupacion = v_estadisticas.ocupacionMensual.valores || [];

    // Inicio INDICADORES DE LLEGADAS Y SALIDAS

    var v_hoy = new Date();
    var v_fecha_hoy =
      v_hoy.getFullYear() +
      "-" +
      String(v_hoy.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(v_hoy.getDate()).padStart(2, "0");

    // Próximas llegadas: hoy o fechas futuras, excluyendo canceladas
    var v_llegadas = v_reservas.filter(function (v_reserva) {
      return (
        v_reserva.llegada >= v_fecha_hoy &&
        v_reserva.estado.toLowerCase() !== "cancelada"
      );
    });

    // Salidas programadas para hoy, excluyendo canceladas
    var v_salidas = v_reservas.filter(function (v_reserva) {
      return (
        v_reserva.salida === v_fecha_hoy &&
        v_reserva.estado.toLowerCase() !== "cancelada"
      );
    });

    document.getElementById("indicador-llegadas").textContent =
      v_llegadas.length;

    document.getElementById("indicador-salidas").textContent = v_salidas.length;

    // fin INDICADORES DE LLEGADAS Y SALIDAS

    // TIPOS DE HABITACION
    document.getElementById("indicador-tipos").textContent = v_tipos.length;

    // RESERVAS RECIENTES
    document.getElementById("indicador-reservas").textContent =
      v_reservas.length;

    // RESERVAS PENDIENTES
    var v_pendientes = v_reservas.filter(function (v_reserva) {
      return v_reserva.estado.toLowerCase() === "pendiente";
    });

    document.getElementById("indicador-pendientes").textContent =
      v_pendientes.length;

    // OCUPACION PROMEDIO
    var v_suma = v_ocupacion.reduce(function (total, valor) {
      return total + Number(valor);
    }, 0);

    var v_promedio = v_ocupacion.length > 0 ? v_suma / v_ocupacion.length : 0;

    document.getElementById("indicador-ocupacion").textContent =
      v_promedio.toFixed(1) + "%";

    //fin de Estadísticas

    //funsion de graficos inicio

    new Chart(document.getElementById("grafico-ocupacion"), {
      type: "line",
      data: {
        labels: v_estadisticas.ocupacionMensual.labels,
        datasets: [
          {
            label: "Ocupación (%)",
            data: v_estadisticas.ocupacionMensual.valores,
            borderColor: "#1b4965",
            backgroundColor: "rgba(27,73,101,.15)",
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, max: 100 } },
      },
    });

    new Chart(document.getElementById("grafico-tipos"), {        //mi enlace con canvas
      type: "bar", // mi estilo de barras
      data: {
        //contiene mi informacion agregda
        labels: v_estadisticas.tiposReserva.labels, // mis nombres
        datasets: [
          // mis datos e la grafica

          {
            data: v_estadisticas.tiposReserva.valores,

            backgroundColor: ["#1b4965", "#e9a23b", "#5fa8d3"],
          },
        ],
      },
      options: {
        maintainAspectRatio: false,

        plugins: {
          // contine mi configuracion de lo comple mentos chart
          legend: {
            display: false, // Oculte el texto que no quiero mostrar en mi configuracion anterior
          },
        },

        scales: {
          // me permite configurar mis ejes de la grafica
          y: {
            // mi ubicacion del eje vertical
            beginAtZero: true, //me permitemie grafiac empiece desde 0
            ticks: {
              // mis marcar y mi etiquetas numericas
              stepSize: 1, // me hace intervalos mi grafica
            },
          },
        },
      },
    });

    //ABLA DE RESERVAS DEL HOTEL

    $("#tabla-reservas").DataTable({
      data: v_estadisticas.reservasRecientes,

      columns: [
        { data: "id", title: "Código" },
        { data: "huesped", title: "Huésped" },
        { data: "habitacion", title: "Habitación" },
        { data: "llegada", title: "Llegada" },
        { data: "salida", title: "Salida" },

        // Mostrar los estados con colores
        {
          data: "estado",
          title: "Estado",

          render: function (data, type, row) {
            if (type !== "display") {
              return data;
            }

            if (data === "Confirmada") {
              return '<span class="estado-reserva confirmada">Confirmada</span>';
            }

            if (data === "Pendiente") {
              return '<span class="estado-reserva pendiente">Pendiente</span>';
            }

            if (data === "Cancelada") {
              return '<span class="estado-reserva cancelada">Cancelada</span>';
            }

            return data;
          },
        },
      ],

      language: {
        url: "assets/lib/datatables/es-ES.json",
      },
    });
  });

  // CALENDARIO DE OCUPACION DEL HOTEL

  v_api.f_obtener_eventos().then(function (v_respuesta) {
    if (!v_respuesta.ok) {
      return;
    }

    new FullCalendar.Calendar(document.getElementById("calendario"), {
      initialView: "dayGridMonth",
      initialDate: "2026-11-01",
      locale: "es",
      height: "auto",
      events: v_respuesta.data,
    }).render();
  });
});
