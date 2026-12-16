# Progra3Grupo1Proyecto

Integrantes

1	Manuel Hernandez Mora
2	María Fernanda Garro Alvarado
3	Kenneth Alvarado
4	Javier Jimenez Bonilla
5	Dixon Gonzalez


https://github.com/Progra3Grupo1/Progra3Grupo1Proyecto





¿CÓMO ESTÁ ORGANIZADO EL SISTEMA?

Es el sitio web de un hotel. Se divide en tres partes:

  views/        Lo que se ve en el navegador (pantallas).
  controllers/  Reciben lo que pide la pantalla y le responden.
  models/       Manejan la información del hotel.

Ejemplo: al reservar, la pantalla (views) envía los datos, el controlador
(controllers) los revisa y el modelo (models) los guarda.


CARPETAS Y ARCHIVOS

  views/                Un archivo .html por cada pantalla.
  views/assets/css/     Apariencia (colores y detalles) de cada pantalla.
  views/assets/js/      Comportamiento (botones, formularios) de cada pantalla.
  views/assets/img/     Fotografías del hotel.
  views/assets/lib/     Herramientas de terceros. No se modifican.
  controllers/          Un archivo .php por cada tema (reservas, habitaciones, etc.).
  models/               Lógica de la información (reservas, usuarios, etc.).
  models/data/          Archivos .json donde se guardan los datos.


PANTALLAS Y SU FUNCIÓN

  index.html          Inicio: presentación del hotel.
  servicios.html      Servicios que ofrece el hotel.
  habitaciones.html   Habitaciones disponibles y sus precios.
  reservas.html       Formulario para hacer una reserva.
  ubicacion.html      Mapa y dirección del hotel.
  login.html          Ingreso del personal con usuario y contraseña.
  dashboard.html      Panel del personal: gráficos, reservas y calendario.
