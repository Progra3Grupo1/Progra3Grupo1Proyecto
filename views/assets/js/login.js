/*----------------------------------------------Variables-----------------------------------------*/
var v_nombre_aplicacion = "Hotel Grupo 1";
var v_url_api = "../controllers";
/*---------------------------------------------On Load---------------------------------------------*/

document.addEventListener("DOMContentLoaded", function () {
  var v_pagina_actual = document.body.dataset.page;
  document.getElementById("app-header").innerHTML = f_dibujar_menu(v_pagina_actual);
  document.getElementById("app-footer").innerHTML = f_dibujar_pie();
});
/*-----------------------------------------------Menu---------------------------------------------*/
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
  for (var i = 0; i < v_enlaces.length; i++) {
    v_elementos_menu += '<li class="nav-item"><a class="nav-link' + (v_enlaces[i].pagina === v_pagina_actual ? " active" : "") +
      '" href="' + v_enlaces[i].ruta + '">' + v_enlaces[i].texto + "</a></li>";
  }
  var v_acceso = f_hay_sesion()
    ? '<li class="nav-item"><a class="nav-link' + (v_pagina_actual === "dashboard" ? " active" : "") + '" href="dashboard.html">Dashboard</a></li>' +
      '<li class="nav-item"><a class="nav-link" href="#" onclick="f_salir()" >Salir</a></li>'
    : '<li class="nav-item"><a class="nav-link' + (v_pagina_actual === "login" ? " active" : "") + '" href="login.html">Ingresar</a></li>';
  return '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">' +
    '<div class="container">' +
    '<a class="navbar-brand" href="index.html">' + v_nombre_aplicacion + "</a>" +
    '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Menú">' +
    '<span class="navbar-toggler-icon"></span></button>' +
    '<div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">' + v_elementos_menu + v_acceso + "</ul></div>" +
    "</div></nav>";
}

/*----------------------------------------------Pie-----------------------------------------------*/
function f_dibujar_pie() {
  return '<div class="container py-4 text-center">' +
    "<p class=\"mb-1\">&copy; " + new Date().getFullYear() + " " + v_nombre_aplicacion + " · Proyecto final Programación 3 · UTC</p>" +
    '<small class="text-muted">Sitio ficticio con fines académicos</small></div>';
}

/*--------------------------------------------General---------------------------------------------*/

function f_mostrar_mensaje(v_tipo, v_texto) {
  document.getElementById("mensaje-login").innerHTML = '<div class="alert alert-' + v_tipo + '">' + v_texto + "</div>";
}

function f_salir() {
  sessionStorage.removeItem("session");
  window.location.href = "index.html";
}

function f_post(v_ruta, v_cuerpo, v_timeout) {
  return new Promise(function (v_resolver) {
    $.ajax({
      url: v_url_api + v_ruta,
      method: "POST",
      data: v_cuerpo ? JSON.stringify(v_cuerpo) : undefined,
      contentType: "application/json",
      dataType: "json",
      timeout: v_timeout
    }).done(function (v_respuesta) {
      v_resolver(v_respuesta);
    }).fail(function (v_peticion) {
      var v_respuesta = v_peticion.responseJSON;
      if(v_respuesta && v_respuesta.error){
        v_resolver(v_respuesta);
      }else{
        v_resolver({ ok: false, data: null, error: { code: "error", message: "Error de Conexión" } });
      }
    });
  });
}

/*--------------------------------------------Login---------------------------------------------*/

function f_ingresar() {
  var v_cuerpo = {
    usuario: document.getElementById("usuario").value.trim(),
    password: document.getElementById("password").value
  };

  if (v_cuerpo.usuario === "" || v_cuerpo.password === "") {
    f_mostrar_mensaje("warning", "Ingrese usuario y contraseña.");
    return;
  }

  f_mostrar_mensaje("info", "Validando…");

  var v_resp = f_post("/AuthController.php", v_cuerpo, 8000); 

  v_resp.then(function (v_respuesta) {
    if (v_respuesta.ok) {
      sessionStorage.setItem("session", JSON.stringify(v_respuesta.data));
      window.location.href = "dashboard.html";
    } else {
      f_mostrar_mensaje("danger", v_respuesta.error.message);
    }
  });

}








