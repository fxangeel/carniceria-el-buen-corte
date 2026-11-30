/*
 * Configuración del negocio.
 * Cambia aquí los datos y se actualizan en toda la página.
 * Los cortes (nombres, imágenes y descripciones) están en js/cortes.js.
 */
window.CONFIG = {
  nombre: "Carnicería El Buen Corte",
  eslogan: "Cortes frescos y de confianza, como en casa.",

  // Número de WhatsApp en formato internacional, solo dígitos (sin +, espacios ni guiones).
  whatsappNumero: "584120000000",
  whatsappMensaje: "Hola, quiero hacer un pedido",

  // Teléfono tal como se muestra en pantalla y en formato para llamar.
  telefonoVisible: "+58 412-000-0000",
  telefonoLlamar: "+584120000000",

  // Dirección que se muestra en la página.
  direccion: "[DIRECCIÓN] Av. Principal, Local 1, Caracas, Venezuela",
  ciudad: "Caracas",
  pais: "VE",
  // Texto que usa Google Maps para ubicar el mapa (puede ser la dirección o coordenadas "10.5061,-66.9146").
  direccionMapa: "Plaza Bolívar, Caracas, Venezuela",

  // Dirección pública de la página (se usa para los datos que lee Google).
  urlSitio: "https://fxangeel.github.io/carniceria-el-buen-corte/",

  // Zona horaria del local: el aviso "Abierto / Cerrado" se calcula con esta hora.
  zonaHoraria: "America/Caracas",

  // Horario. diasSemana: 0 = domingo, 1 = lunes … 6 = sábado. Horas en formato 24 h.
  horario: [
    { dias: "Lunes a viernes", diasSemana: [1, 2, 3, 4, 5], abre: "07:00", cierra: "19:00" },
    { dias: "Sábado", diasSemana: [6], abre: "07:00", cierra: "17:00" },
    { dias: "Domingo", diasSemana: [0], abre: "08:00", cierra: "13:00" }
  ],

  // [EJEMPLO] Métodos de pago que se muestran en Contacto.
  metodosPago: ["Efectivo", "Pago móvil", "Transferencia", "Punto de venta", "Divisas"],

  // Corte destacado en "Recomendado de la semana" (categoría/id de js/cortes.js).
  recomendado: {
    corte: "cerdo/pernil",
    mensaje: "Este fin de semana te recomendamos nuestro pernil: perfecto para el horno y para compartir en familia."
  }
};
