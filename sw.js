/*
 * Service worker: permite instalar la página y abrirla sin conexión.
 * Estrategia "primero la red": con internet siempre se ve la versión más reciente;
 * sin internet se muestra la última copia guardada.
 */
var CACHE = "buen-corte-v1";

var ARCHIVOS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/config.js",
  "js/cortes.js",
  "js/main.js",
  "manifest.webmanifest",
  "img/favicon.svg",
  "img/iconos/icono-192.png"
];

self.addEventListener("install", function (evento) {
  evento.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ARCHIVOS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (claves) {
      return Promise.all(claves.map(function (clave) {
        if (clave !== CACHE) return caches.delete(clave);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (evento) {
  var peticion = evento.request;
  // Solo archivos propios (no mapas, fuentes ni WhatsApp).
  if (peticion.method !== "GET" || new URL(peticion.url).origin !== self.location.origin) return;

  evento.respondWith(
    fetch(peticion).then(function (respuesta) {
      if (respuesta.ok) {
        var copia = respuesta.clone();
        caches.open(CACHE).then(function (cache) { cache.put(peticion, copia); });
      }
      return respuesta;
    }).catch(function () {
      return caches.match(peticion, { ignoreSearch: true }).then(function (guardada) {
        return guardada || caches.match("index.html");
      });
    })
  );
});
