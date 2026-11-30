/*
 * Catálogo de cortes.
 * Para añadir un corte, copia una línea y cambia sus datos.
 *   id:          nombre corto sin espacios ni acentos (único dentro de su categoría)
 *   nombre:      nombre visible
 *   imagen:      ruta de la imagen (cuadrada, por ejemplo 360 × 360)
 *   alt:         descripción de la imagen para lectores de pantalla
 *   ideal:       para qué se recomienda
 *   descripcion: texto corto que aparece al girar la carta
 *   unidad:      "kg" (por defecto) o "unidad"
 */
window.CORTES = {
  categorias: [
    { id: "res", nombre: "Res" },
    { id: "cerdo", nombre: "Cerdo" },
    { id: "pollo", nombre: "Pollo" },
    { id: "embutidos", nombre: "Embutidos" }
  ],

  lista: [
    // ---------- Res ----------
    { categoria: "res", id: "lomito", nombre: "Lomito", imagen: "img/res/lomito.svg", alt: "Lomito de res", ideal: "Plancha y parrilla", descripcion: "El corte más tierno de la res, magro y muy jugoso." },
    { categoria: "res", id: "solomo-de-cuerito", nombre: "Solomo de cuerito", imagen: "img/res/solomo-de-cuerito.svg", alt: "Solomo de cuerito", ideal: "Parrilla", descripcion: "Clásico de la parrilla, con su capa de grasa que le da sabor." },
    { categoria: "res", id: "punta-trasera", nombre: "Punta trasera", imagen: "img/res/punta-trasera.svg", alt: "Punta trasera de res", ideal: "Parrilla y horno", descripcion: "Jugosa, con una capa de grasa que se dora al fuego." },
    { categoria: "res", id: "costilla", nombre: "Costilla", imagen: "img/res/costilla.svg", alt: "Costilla de res", ideal: "Sopas, horno y parrilla", descripcion: "Carne con hueso llena de sabor para cocción lenta." },
    { categoria: "res", id: "bistec", nombre: "Bistec", imagen: "img/res/bistec.svg", alt: "Bistec de res", ideal: "Plancha y sartén", descripcion: "Láminas finas y versátiles para el día a día." },
    { categoria: "res", id: "carne-molida", nombre: "Carne molida", imagen: "img/res/carne-molida.svg", alt: "Carne molida de res", ideal: "Pasticho, hamburguesas y salsas", descripcion: "Molida al momento para tus recetas caseras." },
    { categoria: "res", id: "chocozuela", nombre: "Chocozuela", imagen: "img/res/chocozuela.svg", alt: "Chocozuela de res", ideal: "Guisos y milanesas", descripcion: "Magra y suave, entera o en bistecs." },
    { categoria: "res", id: "falda", nombre: "Falda", imagen: "img/res/falda.svg", alt: "Falda de res", ideal: "Carne mechada", descripcion: "La reina del pabellón: se desmecha fácil y queda jugosa." },

    // ---------- Cerdo ----------
    { categoria: "cerdo", id: "chuleta", nombre: "Chuleta", imagen: "img/cerdo/chuleta.svg", alt: "Chuleta de cerdo", ideal: "Plancha, parrilla o frita", descripcion: "Jugosa, con su hueso y su borde de grasa." },
    { categoria: "cerdo", id: "pernil", nombre: "Pernil", imagen: "img/cerdo/pernil.svg", alt: "Pernil de cerdo", ideal: "Horno y sándwiches", descripcion: "El protagonista de las fiestas: tierno y lleno de sabor." },
    { categoria: "cerdo", id: "costilla", nombre: "Costilla", imagen: "img/cerdo/costilla.svg", alt: "Costilla de cerdo", ideal: "Horno y parrilla", descripcion: "Costillitas carnosas, perfectas con salsa BBQ." },
    { categoria: "cerdo", id: "lomo", nombre: "Lomo", imagen: "img/cerdo/lomo.svg", alt: "Lomo de cerdo", ideal: "Horno y medallones", descripcion: "Corte magro y tierno, fácil de preparar." },
    { categoria: "cerdo", id: "tocineta", nombre: "Tocineta", imagen: "img/cerdo/tocineta.svg", alt: "Tocineta de cerdo", ideal: "Desayunos y hamburguesas", descripcion: "Tiras con el balance justo de carne y grasa." },
    { categoria: "cerdo", id: "codillo", nombre: "Codillo", imagen: "img/cerdo/codillo.svg", alt: "Codillo de cerdo", ideal: "Guisos y horno", descripcion: "Rico en colágeno; se deshace con cocción lenta." },

    // ---------- Pollo ----------
    { categoria: "pollo", id: "pollo-entero", nombre: "Pollo entero", imagen: "img/pollo/pollo-entero.svg", alt: "Pollo entero", ideal: "Horno, sopa y brasa", descripcion: "Fresco del día, entero o picado a tu gusto.", unidad: "unidad" },
    { categoria: "pollo", id: "pechuga", nombre: "Pechuga", imagen: "img/pollo/pechuga.svg", alt: "Pechuga de pollo", ideal: "Plancha y rellenos", descripcion: "Carne blanca y magra, entera o fileteada." },
    { categoria: "pollo", id: "muslo", nombre: "Muslo", imagen: "img/pollo/muslo.svg", alt: "Muslo de pollo", ideal: "Horno, guisos y parrilla", descripcion: "Jugoso y rendidor; no se reseca al cocinarlo." },
    { categoria: "pollo", id: "alas", nombre: "Alas", imagen: "img/pollo/alas.svg", alt: "Alas de pollo", ideal: "Fritas, horneadas o BBQ", descripcion: "Perfectas para picar y compartir." },
    { categoria: "pollo", id: "milanesa", nombre: "Milanesa", imagen: "img/pollo/milanesa.svg", alt: "Milanesa de pollo", ideal: "Empanizada o a la plancha", descripcion: "Pechuga en filetes finos, lista para empanizar." },
    { categoria: "pollo", id: "menudencia", nombre: "Menudencia", imagen: "img/pollo/menudencia.svg", alt: "Menudencia de pollo", ideal: "Sopas y guisos", descripcion: "Mollejas, hígados y corazones frescos." },

    // ---------- Embutidos ----------
    { categoria: "embutidos", id: "chorizo", nombre: "Chorizo", imagen: "img/embutidos/chorizo.svg", alt: "Chorizo", ideal: "Parrilla y desayunos", descripcion: "Chorizo ahumado lleno de sabor." },
    { categoria: "embutidos", id: "jamon", nombre: "Jamón", imagen: "img/embutidos/jamon.svg", alt: "Jamón", ideal: "Sándwiches y pan de jamón", descripcion: "Rebanado al momento, del grosor que prefieras." },
    { categoria: "embutidos", id: "salchichon", nombre: "Salchichón", imagen: "img/embutidos/salchichon.svg", alt: "Salchichón", ideal: "Pasapalos y sándwiches", descripcion: "Curado y especiado, en rodajas o en pieza." },
    { categoria: "embutidos", id: "morcilla", nombre: "Morcilla", imagen: "img/embutidos/morcilla.svg", alt: "Morcilla", ideal: "Parrilla o frita", descripcion: "Tradicional, sabrosa y bien sazonada." },
    { categoria: "embutidos", id: "salchicha", nombre: "Salchicha", imagen: "img/embutidos/salchicha.svg", alt: "Salchicha", ideal: "Perros calientes y desayunos", descripcion: "Salchichas para toda la familia." },
    { categoria: "embutidos", id: "mortadela", nombre: "Mortadela", imagen: "img/embutidos/mortadela.svg", alt: "Mortadela", ideal: "Sándwiches y desayunos", descripcion: "Suave y rendidora, rebanada a tu gusto." }
  ]
};
