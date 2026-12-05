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
    try {
      return !!sessionStorage.getItem("session");
    } catch (v_error) {
      return false;
    }
  }

  function f_dibujar_menu(v_pagina_actual) {
    var v_elementos_menu = "";
    for (var v_indice = 0; v_indice < v_enlaces.length; v_indice++) {
      var v_enlace = v_enlaces[v_indice];
      v_elementos_menu += '<li class="nav-item">' +
        '<a class="nav-link' + (v_enlace.pagina === v_pagina_actual ? " active" : "") +
        '" href="' + v_enlace.ruta + '">' + v_enlace.texto + '</a></li>';
    }


    var v_acceso = f_hay_sesion()

      ? '<li class="nav-item">' +
          '<a class="nav-link' +
          (v_pagina_actual === "dashboard" ? " active" : "") +
          '" href="dashboard.html">' +
          "Dashboard" +
          "</a>" +
        "</li>" +

        '<li class="nav-item">' +
          '<a class="nav-link" href="#" id="btn-logout">' +
          "Salir" +
          "</a>" +
        "</li>"

      : '<li class="nav-item">' +
          '<a class="nav-link' +
          (v_pagina_actual === "login" ? " active" : "") +
          '" href="login.html">' +
          "Ingresar" +
          "</a>" +
        "</li>";


    return '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">' +

      '<div class="container">' +

        '<a class="navbar-brand fw-bold" href="index.html">' +
          v_nombre_aplicacion +
        "</a>" +

        '<button class="navbar-toggler" type="button" ' +
          'data-bs-toggle="collapse" ' +
          'data-bs-target="#menu" ' +
          'aria-controls="menu" ' +
          'aria-expanded="false" ' +
          'aria-label="Menú">' +

          '<span class="navbar-toggler-icon"></span>' +

        "</button>" +

        '<div class="collapse navbar-collapse" id="menu">' +

          '<ul class="navbar-nav ms-auto">' +
            v_elementos_menu +
            v_acceso +
          "</ul>" +

        "</div>" +

      "</div>" +

    "</nav>";
  }


  function f_dibujar_pie() {

    return '<div class="container py-4 text-center">' +

      '<p class="mb-1">' +
        "&copy; " +
        new Date().getFullYear() +
        " " +
        v_nombre_aplicacion +
        " · Proyecto final Programación 3 · UTC" +
      "</p>" +

      '<small>Sitio ficticio con fines académicos</small>' +

    "</div>";
  }


  document.addEventListener("DOMContentLoaded", function () {

    var v_pagina_actual = document.body.dataset.page;

    document.getElementById("app-header").innerHTML =
      f_dibujar_menu(v_pagina_actual);

    document.getElementById("app-footer").innerHTML =
      f_dibujar_pie();


    document.addEventListener("click", function (v_evento) {

      if (v_evento.target.id === "btn-logout") {

        v_evento.preventDefault();

        sessionStorage.removeItem("session");

        window.location.href = "index.html";
      }

    });

  });

})();