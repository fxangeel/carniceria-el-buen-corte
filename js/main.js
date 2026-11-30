/* =========================================================
   Carnicería El Buen Corte — comportamiento de la página
   Los datos del negocio están en js/config.js
   ========================================================= */
(function () {
  "use strict";

  var config = window.CONFIG || {};

  /* ---------- Datos de configuración en la página ---------- */
  function aplicarConfiguracion() {
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var valor = config[el.getAttribute("data-config")];
      if (typeof valor === "string") el.textContent = valor;
    });

    if (config.nombre) document.title = config.nombre;

    // Enlaces de WhatsApp (botón flotante y botones de pedido)
    if (config.whatsappNumero) {
      var urlWhatsapp = "https://wa.me/" + String(config.whatsappNumero).replace(/\D/g, "") +
        "?text=" + encodeURIComponent(config.whatsappMensaje || "");
      document.querySelectorAll(".js-whatsapp").forEach(function (a) {
        a.href = urlWhatsapp;
      });
    }

    // Teléfono
    if (config.telefonoLlamar) {
      document.querySelectorAll(".js-telefono").forEach(function (a) {
        a.href = "tel:" + config.telefonoLlamar;
      });
    }

    // Horario
    var horario = document.getElementById("horario");
    if (horario && Array.isArray(config.horario)) {
      horario.innerHTML = "";
      config.horario.forEach(function (fila) {
        var dt = document.createElement("dt");
        var dd = document.createElement("dd");
        dt.textContent = fila.dias;
        dd.textContent = fila.horas;
        horario.appendChild(dt);
        horario.appendChild(dd);
      });
    }

    // Mapa
    var lugar = encodeURIComponent(config.direccionMapa || config.direccion || "");
    var iframe = document.getElementById("mapa-iframe");
    var enlaceMapa = document.getElementById("mapa-enlace");
    if (iframe) iframe.src = "https://www.google.com/maps?q=" + lugar + "&z=16&output=embed";
    if (enlaceMapa) enlaceMapa.href = "https://www.google.com/maps/search/?api=1&query=" + lugar;

    var anio = document.getElementById("anio");
    if (anio) anio.textContent = new Date().getFullYear();
  }

  /* ---------- Animación de entrada ---------- */
  function iniciarIntro() {
    var raiz = document.documentElement;
    var intro = document.getElementById("intro");
    if (!intro || !raiz.classList.contains("con-intro")) return;

    var terminado = false;
    var temporizador;

    function terminar() {
      if (terminado) return;
      terminado = true;
      clearTimeout(temporizador);
      raiz.classList.remove("con-intro");
      try { sessionStorage.setItem("introVista", "1"); } catch (e) {}
    }

    intro.addEventListener("animationend", function (e) {
      if (e.target === intro) terminar();
    });
    // Respaldo: la animación nunca dura más de 3 segundos.
    temporizador = setTimeout(terminar, 3000);

    var saltar = document.getElementById("intro-saltar");
    if (saltar) {
      saltar.addEventListener("click", terminar);
      saltar.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") terminar();
    });
  }

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    var boton = document.getElementById("menu-btn");
    var menu = document.getElementById("menu");
    if (!boton || !menu) return;

    function cerrar() {
      menu.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      boton.setAttribute("aria-label", "Abrir menú");
    }

    boton.addEventListener("click", function () {
      var abierto = menu.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", String(abierto));
      boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) cerrar();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("abierto")) {
        cerrar();
        boton.focus();
      }
    });
  }

  /* ---------- Pestañas de categorías (accesibles con teclado) ---------- */
  function iniciarPestanas() {
    var lista = document.querySelector('[role="tablist"]');
    if (!lista) return;
    var pestanas = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));

    function activar(pestana, enfocar) {
      pestanas.forEach(function (p) {
        var activa = p === pestana;
        p.setAttribute("aria-selected", String(activa));
        p.tabIndex = activa ? 0 : -1;
        document.getElementById(p.getAttribute("aria-controls")).hidden = !activa;
      });
      if (enfocar) pestana.focus();
    }

    pestanas.forEach(function (pestana, i) {
      pestana.addEventListener("click", function () { activar(pestana, false); });
      pestana.addEventListener("keydown", function (e) {
        var destino = null;
        if (e.key === "ArrowRight") destino = pestanas[(i + 1) % pestanas.length];
        else if (e.key === "ArrowLeft") destino = pestanas[(i - 1 + pestanas.length) % pestanas.length];
        else if (e.key === "Home") destino = pestanas[0];
        else if (e.key === "End") destino = pestanas[pestanas.length - 1];
        if (destino) {
          e.preventDefault();
          activar(destino, true);
        }
      });
    });
  }

  aplicarConfiguracion();
  iniciarIntro();
  iniciarMenu();
  iniciarPestanas();
})();
