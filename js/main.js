/* =========================================================
   Carnicería El Buen Corte — comportamiento de la página
   Datos del negocio: js/config.js · Catálogo: js/cortes.js
   ========================================================= */
(function () {
  "use strict";

  var config = window.CONFIG || {};
  var catalogo = window.CORTES || { categorias: [], lista: [] };
  var raiz = document.documentElement;
  var movimientoReducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     Utilidades
     ========================================================= */
  function $(id) { return document.getElementById(id); }

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function icono(nombre, clase) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("aria-hidden", "true");
    if (clase) svg.setAttribute("class", clase);
    var use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#i-" + nombre);
    svg.appendChild(use);
    return svg;
  }

  // Quita acentos y pasa a minúsculas para comparar textos.
  function normalizar(texto) {
    return String(texto).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  }

  function urlWhatsapp(mensaje) {
    return "https://wa.me/" + String(config.whatsappNumero || "").replace(/\D/g, "") +
      "?text=" + encodeURIComponent(mensaje);
  }

  function leerAlmacen(tipo, clave) {
    try { return window[tipo].getItem(clave); } catch (e) { return null; }
  }
  function guardarAlmacen(tipo, clave, valor) {
    try { window[tipo].setItem(clave, valor); } catch (e) { /* almacenamiento no disponible */ }
  }

  // Anuncia un texto a los lectores de pantalla.
  function anunciar(texto) {
    var aviso = $("aviso");
    if (!aviso) return;
    aviso.textContent = "";
    setTimeout(function () { aviso.textContent = texto; }, 50);
  }

  // "19:00" -> "7:00 p. m."
  function formatoHora(hhmm) {
    var partes = hhmm.split(":");
    var h = parseInt(partes[0], 10);
    var sufijo = h < 12 ? "a. m." : "p. m.";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + partes[1] + " " + sufijo;
  }

  function aMinutos(hhmm) {
    var partes = hhmm.split(":");
    return parseInt(partes[0], 10) * 60 + parseInt(partes[1], 10);
  }

  /* =========================================================
     Datos de configuración en la página
     ========================================================= */
  function aplicarConfiguracion() {
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var valor = config[el.getAttribute("data-config")];
      if (typeof valor === "string") el.textContent = valor;
    });

    if (config.whatsappNumero) {
      var url = urlWhatsapp(config.whatsappMensaje || "");
      document.querySelectorAll(".js-whatsapp").forEach(function (a) { a.href = url; });
    }

    if (config.telefonoLlamar) {
      document.querySelectorAll(".js-telefono").forEach(function (a) {
        a.href = "tel:" + config.telefonoLlamar;
      });
    }

    // Horario
    var horario = $("horario");
    if (horario && Array.isArray(config.horario)) {
      horario.innerHTML = "";
      config.horario.forEach(function (fila) {
        horario.appendChild(crear("dt", null, fila.dias));
        horario.appendChild(crear("dd", null, formatoHora(fila.abre) + " – " + formatoHora(fila.cierra)));
      });
    }

    // Métodos de pago
    var pagos = $("pagos");
    if (pagos && Array.isArray(config.metodosPago)) {
      config.metodosPago.forEach(function (metodo) {
        var li = crear("li");
        li.appendChild(icono("pago"));
        li.appendChild(document.createTextNode(metodo));
        pagos.appendChild(li);
      });
    }

    // Mapa
    var lugar = encodeURIComponent(config.direccionMapa || config.direccion || "");
    if ($("mapa-iframe")) $("mapa-iframe").src = "https://www.google.com/maps?q=" + lugar + "&z=16&output=embed";
    if ($("mapa-enlace")) $("mapa-enlace").href = "https://www.google.com/maps/search/?api=1&query=" + lugar;

    if ($("anio")) $("anio").textContent = new Date().getFullYear();
  }

  /* =========================================================
     Datos para Google (Schema.org: negocio local)
     ========================================================= */
  function datosEstructurados() {
    var nombresDias = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var datos = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: config.nombre,
      description: config.eslogan,
      url: config.urlSitio,
      image: config.urlSitio ? config.urlSitio + "img/og-imagen.png" : undefined,
      telephone: config.telefonoLlamar,
      address: {
        "@type": "PostalAddress",
        streetAddress: config.direccion,
        addressLocality: config.ciudad,
        addressCountry: config.pais
      },
      paymentAccepted: (config.metodosPago || []).join(", "),
      openingHoursSpecification: (config.horario || []).map(function (fila) {
        return {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: fila.diasSemana.map(function (d) { return nombresDias[d]; }),
          opens: fila.abre,
          closes: fila.cierra
        };
      })
    };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(datos);
    document.head.appendChild(script);
  }

  /* =========================================================
     Abierto / cerrado según el horario
     ========================================================= */
  function horaLocal() {
    var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var ahora = new Date();
    try {
      var partes = new Intl.DateTimeFormat("en-US", {
        timeZone: config.zonaHoraria || undefined,
        weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(ahora);
      var valor = {};
      partes.forEach(function (p) { valor[p.type] = p.value; });
      return { dia: dias[valor.weekday], minutos: parseInt(valor.hour, 10) % 24 * 60 + parseInt(valor.minute, 10) };
    } catch (e) {
      return { dia: ahora.getDay(), minutos: ahora.getHours() * 60 + ahora.getMinutes() };
    }
  }

  function turnoDelDia(dia) {
    var horario = config.horario || [];
    for (var i = 0; i < horario.length; i++) {
      if (horario[i].diasSemana.indexOf(dia) !== -1) return horario[i];
    }
    return null;
  }

  function calcularEstado() {
    var nombresDias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    var ahora = horaLocal();
    var hoy = turnoDelDia(ahora.dia);

    if (hoy && ahora.minutos >= aMinutos(hoy.abre) && ahora.minutos < aMinutos(hoy.cierra)) {
      return { abierto: true, texto: "Abierto ahora · cierra a las " + formatoHora(hoy.cierra) };
    }
    if (hoy && ahora.minutos < aMinutos(hoy.abre)) {
      return { abierto: false, texto: "Cerrado · abre hoy a las " + formatoHora(hoy.abre) };
    }
    for (var d = 1; d <= 7; d++) {
      var dia = (ahora.dia + d) % 7;
      var turno = turnoDelDia(dia);
      if (turno) {
        var cuando = d === 1 ? "mañana" : "el " + nombresDias[dia];
        return { abierto: false, texto: "Cerrado · abre " + cuando + " a las " + formatoHora(turno.abre) };
      }
    }
    return { abierto: false, texto: "Cerrado" };
  }

  function iniciarEstado() {
    var etiquetas = document.querySelectorAll(".js-estado");
    if (!etiquetas.length || !Array.isArray(config.horario)) return;
    function actualizar() {
      var estado = calcularEstado();
      etiquetas.forEach(function (el) {
        el.textContent = estado.texto;
        el.classList.toggle("estado--abierto", estado.abierto);
        el.hidden = false;
      });
    }
    actualizar();
    setInterval(actualizar, 60000);
  }

  /* =========================================================
     Pedido (lista que se envía por WhatsApp)
     ========================================================= */
  var indiceCortes = {};
  catalogo.lista.forEach(function (corte) {
    indiceCortes[corte.categoria + "/" + corte.id] = corte;
  });

  function nombreCategoria(id) {
    for (var i = 0; i < catalogo.categorias.length; i++) {
      if (catalogo.categorias[i].id === id) return catalogo.categorias[i].nombre;
    }
    return id;
  }

  function pasoDe(corte) { return corte.unidad === "unidad" ? 1 : 0.5; }

  function formatoCantidad(cantidad, corte) {
    var numero = String(cantidad).replace(".", ",");
    if (corte.unidad === "unidad") return numero + (cantidad === 1 ? " unidad" : " unidades");
    return numero + " kg";
  }

  var pedido = (function () {
    var items = [];
    var notas = "";

    try {
      var guardado = JSON.parse(leerAlmacen("localStorage", "pedido") || "null");
      if (guardado && Array.isArray(guardado.items)) {
        items = guardado.items.filter(function (it) { return indiceCortes[it.clave] && it.cantidad > 0; });
        notas = typeof guardado.notas === "string" ? guardado.notas : "";
      }
    } catch (e) { /* datos dañados: se empieza vacío */ }

    function guardar() {
      guardarAlmacen("localStorage", "pedido", JSON.stringify({ items: items, notas: notas }));
    }

    function buscar(clave) {
      for (var i = 0; i < items.length; i++) if (items[i].clave === clave) return items[i];
      return null;
    }

    return {
      items: function () { return items; },
      notas: function () { return notas; },
      setNotas: function (texto) { notas = texto; guardar(); },
      agregar: function (clave) {
        var corte = indiceCortes[clave];
        var item = buscar(clave);
        if (item) item.cantidad += pasoDe(corte);
        else items.push({ clave: clave, cantidad: 1 }); // 1 kg o 1 unidad
        guardar();
        renderPedido(true);
      },
      cambiar: function (clave, signo) {
        var corte = indiceCortes[clave];
        var item = buscar(clave);
        if (!item) return;
        item.cantidad = Math.round((item.cantidad + signo * pasoDe(corte)) * 10) / 10;
        if (item.cantidad <= 0) items.splice(items.indexOf(item), 1);
        guardar();
        renderPedido(false);
      },
      quitar: function (clave) {
        var item = buscar(clave);
        if (item) items.splice(items.indexOf(item), 1);
        guardar();
        renderPedido(false);
      },
      vaciar: function () {
        items = [];
        notas = "";
        guardar();
        renderPedido(false);
      },
      mensaje: function () {
        var lineas = [(config.whatsappMensaje || "Hola, quiero hacer un pedido") + ":"];
        items.forEach(function (it) {
          var corte = indiceCortes[it.clave];
          lineas.push("• " + corte.nombre + " (" + nombreCategoria(corte.categoria) + "): " + formatoCantidad(it.cantidad, corte));
        });
        if (notas.trim()) lineas.push("", "Notas: " + notas.trim());
        return lineas.join("\n");
      }
    };
  })();

  function botonCantidad(nombreIcono, etiqueta, alPulsar) {
    var b = crear("button", "boton-icono");
    b.type = "button";
    b.setAttribute("aria-label", etiqueta);
    b.appendChild(icono(nombreIcono));
    b.addEventListener("click", alPulsar);
    return b;
  }

  function renderPedido(animar) {
    var items = pedido.items();
    var lista = $("pedido-lista");
    var cuenta = $("pedido-cuenta");
    var flotante = $("abrir-pedido");
    var enviar = $("enviar-pedido");

    cuenta.textContent = items.length;
    flotante.hidden = items.length === 0;
    flotante.setAttribute("aria-label", "Abrir mi pedido: " + items.length + (items.length === 1 ? " corte" : " cortes"));
    if (animar && !movimientoReducido) {
      flotante.classList.remove("rebote");
      void flotante.offsetWidth;
      flotante.classList.add("rebote");
    }

    lista.innerHTML = "";
    items.forEach(function (it) {
      var corte = indiceCortes[it.clave];
      var li = crear("li", "pedido__item");

      var nombre = crear("span", "pedido__nombre", corte.nombre);
      nombre.appendChild(crear("small", null, nombreCategoria(corte.categoria)));
      li.appendChild(nombre);

      var cantidad = crear("div", "cantidad");
      cantidad.appendChild(botonCantidad("menos", "Quitar " + (corte.unidad === "unidad" ? "una unidad" : "medio kilo") + " de " + corte.nombre, function () {
        pedido.cambiar(it.clave, -1);
      }));
      cantidad.appendChild(crear("output", null, formatoCantidad(it.cantidad, corte)));
      cantidad.appendChild(botonCantidad("mas", "Añadir " + (corte.unidad === "unidad" ? "una unidad" : "medio kilo") + " de " + corte.nombre, function () {
        pedido.cambiar(it.clave, 1);
      }));
      li.appendChild(cantidad);

      li.appendChild(botonCantidad("basura", "Eliminar " + corte.nombre + " del pedido", function () {
        pedido.quitar(it.clave);
        anunciar(corte.nombre + " eliminado del pedido");
      }));

      lista.appendChild(li);
    });

    $("pedido-vacio").hidden = items.length > 0;
    $("vaciar-pedido").hidden = items.length === 0;
    if (items.length) {
      enviar.href = urlWhatsapp(pedido.mensaje());
      enviar.removeAttribute("aria-disabled");
    } else {
      enviar.href = "#";
      enviar.setAttribute("aria-disabled", "true");
    }
  }

  function iniciarPedido() {
    var dialogo = $("pedido");
    var abrir = $("abrir-pedido");
    var notas = $("pedido-notas");

    notas.value = pedido.notas();
    notas.addEventListener("input", function () {
      pedido.setNotas(notas.value);
      if (pedido.items().length) $("enviar-pedido").href = urlWhatsapp(pedido.mensaje());
    });

    abrir.addEventListener("click", function () {
      ocultarGlobo();
      if (typeof dialogo.showModal === "function") dialogo.showModal();
      else dialogo.setAttribute("open", "");
    });

    function cerrar() {
      if (typeof dialogo.close === "function") dialogo.close();
      else dialogo.removeAttribute("open");
    }
    $("cerrar-pedido").addEventListener("click", cerrar);
    // Cerrar al tocar fuera del panel
    dialogo.addEventListener("click", function (e) { if (e.target === dialogo) cerrar(); });
    dialogo.addEventListener("close", function () { abrir.focus(); });

    $("vaciar-pedido").addEventListener("click", function () {
      if (window.confirm("¿Vaciar todo el pedido?")) {
        pedido.vaciar();
        notas.value = "";
        anunciar("Pedido vacío");
      }
    });

    $("enviar-pedido").addEventListener("click", function (e) {
      if (!pedido.items().length) e.preventDefault();
    });

    renderPedido(false);
  }

  /* =========================================================
     Catálogo: cartas que giran, pestañas y buscador
     ========================================================= */
  var cartaGirada = null;

  function girar(carta, mostrarDorso, moverFoco) {
    var frente = carta.querySelector(".carta__frente");
    var espera = movimientoReducido ? 0 : 380; // la cara nueva se vuelve visible a mitad del giro

    if (mostrarDorso && cartaGirada && cartaGirada !== carta) girar(cartaGirada, false, false);
    carta.classList.toggle("girada", mostrarDorso);
    frente.setAttribute("aria-expanded", String(mostrarDorso));
    cartaGirada = mostrarDorso ? carta : (cartaGirada === carta ? null : cartaGirada);

    if (moverFoco) {
      setTimeout(function () {
        if (mostrarDorso) carta.querySelector(".carta__dorso .boton-icono").focus();
        else frente.focus();
      }, espera);
    }
  }

  function crearCarta(corte, prefijo) {
    var clave = corte.categoria + "/" + corte.id;
    var idDorso = prefijo + "-" + corte.categoria + "-" + corte.id;

    var li = crear("li", "carta");
    var interior = crear("div", "carta__interior");

    // Frente
    var frente = crear("button", "carta__frente");
    frente.type = "button";
    frente.setAttribute("aria-expanded", "false");
    frente.setAttribute("aria-controls", idDorso);
    frente.setAttribute("aria-label", corte.nombre + ": ver descripción");
    var img = crear("img");
    img.src = corte.imagen;
    img.alt = corte.alt || corte.nombre;
    img.width = 360;
    img.height = 360;
    img.loading = "lazy";
    img.decoding = "async";
    frente.appendChild(img);
    frente.addEventListener("click", function () { girar(li, true, true); });

    // Dorso
    var dorso = crear("div", "carta__dorso");
    dorso.id = idDorso;
    dorso.appendChild(crear("h3", null, corte.nombre));
    if (corte.ideal) dorso.appendChild(crear("p", "carta__ideal", "Ideal para: " + corte.ideal));
    dorso.appendChild(crear("p", "carta__descripcion", corte.descripcion || ""));

    var acciones = crear("div", "carta__acciones");

    var anadir = crear("button", "boton-icono boton-icono--rojo");
    anadir.type = "button";
    anadir.setAttribute("aria-label", "Añadir " + corte.nombre + " al pedido");
    anadir.title = "Añadir al pedido";
    anadir.appendChild(icono("mas"));
    anadir.addEventListener("click", function () {
      pedido.agregar(clave);
      anunciar(corte.nombre + " añadido al pedido");
      anadir.classList.add("boton-icono--hecho");
      anadir.querySelector("use").setAttribute("href", "#i-check");
      setTimeout(function () {
        anadir.classList.remove("boton-icono--hecho");
        anadir.querySelector("use").setAttribute("href", "#i-mas");
      }, 1200);
    });

    var whatsapp = crear("a", "boton-icono boton-icono--whatsapp");
    whatsapp.href = urlWhatsapp("Hola, quiero pedir " + corte.nombre + " (" + nombreCategoria(corte.categoria) + ")");
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener";
    whatsapp.setAttribute("aria-label", "Pedir " + corte.nombre + " por WhatsApp");
    whatsapp.title = "Pedir por WhatsApp";
    whatsapp.appendChild(icono("whatsapp"));

    var volver = crear("button", "boton-icono");
    volver.type = "button";
    volver.setAttribute("aria-label", "Volver a la imagen de " + corte.nombre);
    volver.title = "Volver";
    volver.appendChild(icono("girar"));
    volver.addEventListener("click", function () { girar(li, false, true); });

    acciones.appendChild(anadir);
    acciones.appendChild(whatsapp);
    acciones.appendChild(volver);
    dorso.appendChild(acciones);

    // Tocar el dorso (fuera de los botones) también da la vuelta a la carta.
    dorso.addEventListener("click", function (e) {
      if (!e.target.closest("button, a")) girar(li, false, false);
    });
    dorso.addEventListener("keydown", function (e) {
      if (e.key === "Escape") girar(li, false, true);
    });

    interior.appendChild(frente);
    interior.appendChild(dorso);
    li.appendChild(interior);
    return li;
  }

  function iniciarCatalogo() {
    var contenedor = $("catalogo");
    if (!contenedor) return;

    // Pestañas
    var lista = crear("div", "pestanas");
    lista.setAttribute("role", "tablist");
    lista.setAttribute("aria-label", "Categorías de cortes");
    contenedor.appendChild(lista);

    var pestanas = [];
    catalogo.categorias.forEach(function (cat, i) {
      var tab = crear("button", null, cat.nombre);
      tab.type = "button";
      tab.id = "tab-" + cat.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "panel-" + cat.id);
      tab.setAttribute("aria-selected", String(i === 0));
      tab.tabIndex = i === 0 ? 0 : -1;
      lista.appendChild(tab);
      pestanas.push(tab);

      var panel = crear("div", "panel");
      panel.id = "panel-" + cat.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = i !== 0;
      var ul = crear("ul", "cartas");
      catalogo.lista.forEach(function (corte) {
        if (corte.categoria === cat.id) ul.appendChild(crearCarta(corte, "c"));
      });
      panel.appendChild(ul);
      contenedor.appendChild(panel);
    });

    function activar(tab, enfocar) {
      pestanas.forEach(function (p) {
        var activa = p === tab;
        p.setAttribute("aria-selected", String(activa));
        p.tabIndex = activa ? 0 : -1;
        $(p.getAttribute("aria-controls")).hidden = !activa;
      });
      if (enfocar) tab.focus();
    }

    pestanas.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activar(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var destino = null;
        if (e.key === "ArrowRight") destino = pestanas[(i + 1) % pestanas.length];
        else if (e.key === "ArrowLeft") destino = pestanas[(i - 1 + pestanas.length) % pestanas.length];
        else if (e.key === "Home") destino = pestanas[0];
        else if (e.key === "End") destino = pestanas[pestanas.length - 1];
        if (destino) { e.preventDefault(); activar(destino, true); }
      });
    });

    // Buscador
    var buscador = $("buscador");
    var sinResultados = $("sin-resultados");
    var resultados = null;

    buscador.addEventListener("input", function () {
      var consulta = normalizar(buscador.value);
      if (resultados) { resultados.remove(); resultados = null; }
      cartaGirada = null;

      if (!consulta) {
        contenedor.classList.remove("catalogo--buscando");
        sinResultados.hidden = true;
        return;
      }

      var encontrados = catalogo.lista.filter(function (corte) {
        return normalizar(corte.nombre + " " + nombreCategoria(corte.categoria) + " " + (corte.ideal || "")).indexOf(consulta) !== -1;
      });

      contenedor.classList.add("catalogo--buscando");
      sinResultados.hidden = encontrados.length > 0;

      if (encontrados.length) {
        resultados = crear("div", "resultados");
        resultados.appendChild(crear("p", "resultados-titulo",
          encontrados.length + (encontrados.length === 1 ? " corte encontrado" : " cortes encontrados")));
        var ul = crear("ul", "cartas");
        encontrados.forEach(function (corte) { ul.appendChild(crearCarta(corte, "r")); });
        resultados.appendChild(ul);
        contenedor.appendChild(resultados);
      }
      anunciar(encontrados.length ? encontrados.length + " resultados" : "Sin resultados");
    });
  }

  /* =========================================================
     Recomendado de la semana
     ========================================================= */
  function iniciarRecomendado() {
    var rec = config.recomendado;
    var corte = rec && indiceCortes[rec.corte];
    var seccion = $("recomendado");
    if (!corte || !seccion) return;

    $("recomendado-imagen").src = corte.imagen;
    $("recomendado-imagen").alt = corte.alt || corte.nombre;
    $("recomendado-titulo").textContent = corte.nombre;
    $("recomendado-mensaje").textContent = rec.mensaje || corte.descripcion;
    $("recomendado-ideal").textContent = corte.ideal || "";
    $("recomendado-whatsapp").href = urlWhatsapp("Hola, quiero pedir el recomendado de la semana: " + corte.nombre);
    $("recomendado-anadir").addEventListener("click", function () {
      pedido.agregar(rec.corte);
      anunciar(corte.nombre + " añadido al pedido");
    });
    seccion.hidden = false;
  }

  /* =========================================================
     Animación de entrada
     ========================================================= */
  function iniciarIntro(alTerminar) {
    var intro = $("intro");
    if (!intro || !raiz.classList.contains("con-intro")) { alTerminar(); return; }

    var terminado = false;
    var temporizador;

    function terminar() {
      if (terminado) return;
      terminado = true;
      clearTimeout(temporizador);
      raiz.classList.remove("con-intro");
      guardarAlmacen("sessionStorage", "introVista", "1");
      alTerminar();
    }

    intro.addEventListener("animationend", function (e) { if (e.target === intro) terminar(); });
    temporizador = setTimeout(terminar, 3000); // nunca dura más de 3 segundos

    var saltar = $("intro-saltar");
    if (saltar) {
      saltar.addEventListener("click", terminar);
      saltar.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") terminar(); });
  }

  /* =========================================================
     Globo "¿Hacemos tu pedido?"
     ========================================================= */
  var globoTemporizador;
  function ocultarGlobo() {
    var globo = $("whatsapp-globo");
    if (globo) globo.hidden = true;
    clearTimeout(globoTemporizador);
  }

  function iniciarGlobo() {
    var globo = $("whatsapp-globo");
    if (!globo || leerAlmacen("sessionStorage", "globoVisto") === "1") return;
    setTimeout(function () {
      if ($("pedido").open || window.scrollY > 600) return;
      globo.hidden = false;
      guardarAlmacen("sessionStorage", "globoVisto", "1");
      globoTemporizador = setTimeout(ocultarGlobo, 9000);
    }, 4000);
    $("whatsapp-globo-cerrar").addEventListener("click", ocultarGlobo);
  }

  /* =========================================================
     Menú móvil y sección activa
     ========================================================= */
  function iniciarMenu() {
    var boton = $("menu-btn");
    var menu = $("menu");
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
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("abierto")) { cerrar(); boton.focus(); }
    });

    // Resalta en el menú la sección que se está viendo.
    if (!("IntersectionObserver" in window)) return;
    var enlaces = {};
    menu.querySelectorAll('a[href^="#"]').forEach(function (a) { enlaces[a.getAttribute("href").slice(1)] = a; });
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        Object.keys(enlaces).forEach(function (id) {
          var activo = id === entrada.target.id;
          enlaces[id].classList.toggle("activo", activo);
          if (activo) enlaces[id].setAttribute("aria-current", "location");
          else enlaces[id].removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(enlaces).forEach(function (id) { if ($(id)) observador.observe($(id)); });
  }

  /* =========================================================
     Aparición al hacer scroll
     ========================================================= */
  function iniciarRevelado() {
    var elementos = document.querySelectorAll(".revelar");
    if (movimientoReducido || !("IntersectionObserver" in window)) {
      elementos.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    elementos.forEach(function (el) { observador.observe(el); });
  }

  /* =========================================================
     Botón "Volver arriba"
     ========================================================= */
  function iniciarVolverArriba() {
    var boton = $("volver-arriba");
    if (!boton) return;
    var pendiente = false;
    window.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () {
        var mostrar = window.scrollY > 700;
        boton.hidden = !mostrar;
        if (mostrar) ocultarGlobo();
        pendiente = false;
      });
    }, { passive: true });
    boton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: movimientoReducido ? "auto" : "smooth" });
      $("hero-titulo").setAttribute("tabindex", "-1");
      $("hero-titulo").focus({ preventScroll: true });
    });
  }

  /* =========================================================
     App instalable y uso sin conexión
     ========================================================= */
  function registrarServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (location.protocol !== "https:" && !local) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* sin soporte: la página funciona igual */ });
    });
  }

  /* =========================================================
     Inicio
     ========================================================= */
  aplicarConfiguracion();
  datosEstructurados();
  iniciarEstado();
  iniciarCatalogo();
  iniciarPedido();
  iniciarRecomendado();
  iniciarMenu();
  iniciarRevelado();
  iniciarVolverArriba();
  iniciarIntro(iniciarGlobo);
  registrarServiceWorker();
})();
