// ==========================================
// APP.JS — Pool Party de Fran (con Supabase)
// ==========================================
// Estructura:
//   0. Configuración (lo que editas)
//   1. Referencias al DOM
//   2. Utilidades compartidas
//   3. Conexión con Supabase
//   4. Estado compartido
//   5. Dedicatorias y confirmación por WhatsApp
//   6. Mesa de regalos
//   7. Encuesta "¿Quién se pone más pedo?"
//   8. Cuenta regresiva
//   9. Efectos visuales
//  10. Arranque (iniciar)
//
// Dedicatorias, regalos apartados y votos viven en Supabase,
// así que todos los invitados ven lo mismo.

// ==========================================
// 0. CONFIGURACIÓN
// ==========================================

// ---- Supabase ----
const SUPABASE_URL = "https://zvexroklvfpeikzhynko.supabase.co";

const SUPABASE_KEY = "sb_publishable_oiSyeJ8O6cVOu-pmi7k9OA_u2TXw5KL";

// ---- Contacto y fecha ----
// Número de WhatsApp con código de país, sin "+" ni espacios
const WHATSAPP_NUMERO = "5217712711689";
const WHATSAPP_MENSAJE = "Hijo de Perra... Cuenta conmigo ";

// Fecha de la fiesta con zona horaria de CDMX (UTC-6). Debe coincidir con la hora del HTML.
const FECHA_FIESTA = new Date("2027-01-30T18:00:00-06:00");

// ---- Encuesta ----
// Opción que siempre aparece primero, aunque nadie haya dejado dedicatoria
const ENCUESTA_OPCION_INICIAL = "Fran";
const ENCUESTA_MAX_OPCIONES = 40; // tope, para que un flood de nombres no rompa la lista

// ---- Actualización automática ----
const INTERVALO_REFRESCO_MS = 30000; // cada cuánto se recargan muro, regalos y encuesta

// ---- Claves de localStorage (solo datos de ESTE dispositivo) ----
const CLAVES_LOCALES = {
  votante: "pool_party_fran_votante",   // identificador anónimo para votar una vez
  miVoto: "pool_party_fran_mi_voto"     // por quién votó este dispositivo
};

// ---- Decoración de fondo ----
// Rutas de PNG (de preferencia con fondo transparente).
// Se reparten al azar por la página y se repiten si hay pocas.
const DECORACIONES = [
  "decor/fran.png",
  "decor/fran1.png",
  "decor/fran2.png",
  "decor/fran3.png",
  "decor/fran4.png",
  "decor/fran5.png",
  "decor/fran6.png",
  "decor/fran7.png",
  "decor/fran8.png",
  "decor/fran9.png",
  "decor/fran10.png",
  "decor/fran11.png",
  "decor/fran12.png",
  "decor/fran13.png",
  "decor/fran14.png",
  "decor/fran15.png",
  "decor/fran16.png"
];
const DECOR_CANTIDAD = 16;       // en pantallas grandes
const DECOR_CANTIDAD_MOVIL = 8;  // en celular, para no saturar

// ---- Mesa de regalos ----
// Cómo llenar cada producto:
//  - id:     debe ser "regalo-1", "regalo-2"... (la base de datos solo acepta ese formato).
//            Único y estable: no lo cambies una vez que haya regalos apartados.
//  - imagen: URL directa a la imagen (clic derecho sobre la foto del producto
//            → "Copiar dirección de imagen"). Debe terminar en .jpg/.png/.webp
//            o venir de un dominio de imágenes (ej. m.media-amazon.com).
//  - link:   URL de la página del producto (Amazon, Mercado Libre, etc.).
//  - precio: número, sin símbolos. Si no quieres mostrarlo, déjalo en null.
const CATALOGO_REGALOS = [
    {
    id: "regalo-1",
    titulo: "Honda civic",
    precio: 719900,
    imagen: "https://http2.mlstatic.com/D_NQ_NP_2X_603847-MLM111649702543_052026-F-honda-civic-touring-hev-2026.webp",
    link: "https://auto.mercadolibre.com.mx/MLM-2929467673-honda-civic-touring-hev-2026-_JM#polycard_client=search-desktop&price_drop=not_apply&be_origin=backend&overlay_label=not_apply&search_layout=grid&position=1&type=item&tracking_id=01385d14-bde4-4720-bec0-7f07eb1f3d49&overlay_label_capability=not_apply&sid=search"
  },
  {
    id: "regalo-2",
    titulo: "Vibrador",
    precio: 300,
    imagen: "https://m.media-amazon.com/images/G/33/apparel/rcxgs/tile._CB483369929_.gif",
    link: "https://www.amazon.com.mx/QIKKOP-Vibradorador-Succionador-Estimulador-Herramientas/dp/B0DX6PL6LC/ref=sr_1_14?__mk_es_MX=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=2XJ8N8DAYRHP3&dib=eyJ2IjoiMSJ9.o8zcYBrwFoIPzNuIw5GfyueQ1VcyCb59HngiF87Z4CA67eEzj0Jpp6MwzjDF7ohj-GDkfxj5Recs7GlQCkBJG3mzAYCUIaKh3usaQW0uNQD7qq6QfQpmH7a1eZmxM8rIN88rJGkc0MQ-NPBP_v24qvNsM-r1fEkOaKEvxzn2IhNp-dQQ5YQ_RVSKWPCKPPWX2Cn3YKwsyE__POz-D-4usKM6eV36M6sdAinNbh2Rppr-cd8kRrPTjnXJESI-PiUhioqhXDvKPWEjg9LTICa_VtO4Jewai21q1zoMkYOmTHE.-Da0AUSorAWRkeuALYkc1jVYsj1ea1eWWhIYmlYqW2o&dib_tag=se&keywords=vibrador&qid=1796347025&sprefix=vibrador%2Caps%2C159&sr=8-14&ufe=app_do%3Aamzn1.fos.de93fa6a-174c-4df7-be7c-5bc8e9c5a71b&th=1"
  },
  {
    id: "regalo-3",
    titulo: "Balatas Pointer 2003",
    precio: 317,
    imagen: "https://http2.mlstatic.com/D_NQ_NP_2X_778576-MLA106596293034_022026-F.webp",
    link: "https://www.mercadolibre.com.mx/balata-disco-de-freno-volkswagen-pointer-18-20002003/up/MLMU500356395#polycard_client=search-desktop&be_origin=backend&overlay_label=not_apply&search_layout=stack&position=3&type=product&tracking_id=9f07e6a8-ebdf-4da0-985a-2768a30f0b83&overlay_label_capability=not_apply&wid=MLM3261220278&sid=search"
  },
  {
    id: "regalo-4",
    titulo: "Lavadora 12kg",
    precio: 8499,
    imagen: "https://www.lg.com/content/dam/channel/wcms/mx/2025/october/lavas-ai/2010x1334/WM12WVC4S6.jpg/jcr:content/renditions/thum-1600x1062.jpeg?w=800",
    link: "https://www.lg.com/mx/lavadoras-y-secadoras/lavadoras-de-carga-frontal/wm12wvc4s6/?utm_source=google&utm_medium=cpc&utm_campaign=HQ-HS%2FES-D2C_HS_WM_MX_26_NA_Assembly_All-SP-WM_lg.com_purchase_NA_google-ads_PMAX_OTH_tROAS_PUR_AO&gclsrc=aw.ds&gad_source=1&gad_campaignid=20023212150&gbraid=0AAAAApg0UjEdPQ3vUbXEUYqXADw7AdjzJ&gclid=Cj0KCQiAw8TYBhCLARIsAORGCx47FlGi3WKS-HGjCcq1p7F-i3s8lYRABk23zowWeGmDCUNPqkpDy1oaAoq1EALw_wcB"
  },
  {
    id: "regalo-5",
    titulo: "Zoologist Penguin Deluxe",
    precio: 3953,
    imagen: "https://www.zoologistperfumes.com/cdn/shop/files/Bottle-Front-Penguin_800x.jpg?v=1772388281",
    link: "https://www.zoologistperfumes.com/products/zoologist-penguin-deluxe-bottle?srsltid=AY6E960mRXOKahuWYWf-_6wfkILtSOGx_83pz2hgV208NmyzAka2nO6Q"
  },
  {
    id: "regalo-6",
    titulo: "PlayStation 5",
    precio: 12499,
    imagen: "https://i5-mx.walmartimages.com/asr/d3b18548-c9e0-43e6-9fa3-3cbeb33cc424.d894abfc683c968010385e1b670cd5a2.jpeg?odnHeight=612&odnWidth=612&odnBg=FFFFFF",
    link: "https://www.bodegaaurrera.com.mx/ip/consola-playstation-5-digital-825-gb-mas-astro-bot-y-gran-turismo-7/00071171902354"
  },
  {
    id: "regalo-7",
    titulo: "Desarrollo inmobilirio",
    precio: 1578562000,
    imagen: "https://img.jamesedition.com/listing_images/2025/06/05/08/42/17/1bc5d09f-9619-4edc-ba22-dfcaafa7336b/je/1900xxs.jpg",
    link: "https://www.jamesedition.com/es/real_estate/water-cay-turks-and-caicos-islands/water-cay-the-premier-luxury-beachfront-development-opportunity-in-the-caribbean-15196634"
  },
  {
    id: "regalo-8",
    titulo: "Rotoplas 1000L",
    precio: 47799,
    imagen: "https://cdn.homedepot.com.mx/productos/455947/455947-m.jpg",
    link: "https://www.homedepot.com.mx/p/rotoplas-tanque-de-almacenamiento-vertical-10000l-de-polietileno-con-tapa-550046-455947"
  },
  {
    id: "regalo-9",
    titulo: "Asador de carbon",
    precio: 3699,
    imagen: "https://i5-mx.walmartimages.com/asr/6f312897-98e5-4dad-94ed-feb0e4660e38.c538c5b7791fb46a8e9dc8cd332c3980.jpeg?odnHeight=640&odnWidth=640&odnBg=FFFFFF",
    link: "https://www.walmart.com.mx/ip/asador-de-carbon-grande-avera-con-parrilla-ajustable-elevador-color-gris-alta-resistencia-acb03/00750083601035?classType=REGULAR&athbdg=L1300"
  }
];

// ==========================================
// 1. REFERENCIAS AL DOM
// ==========================================
// Formulario de confirmación / dedicatorias
const rsvpForm = document.getElementById("rsvp-form");
const inputNombre = document.getElementById("input-nombre");
const inputMensaje = document.getElementById("input-mensaje");
const btnConfirmar = document.getElementById("btn-confirmar");
const formStatus = document.getElementById("form-status");

// Muro de dedicatorias
const muroEmpty = document.getElementById("muro-empty");
const muroGrid = document.getElementById("muro-grid");

// Mesa de regalos
const regalosGrid = document.getElementById("regalos-grid");

// Encuesta
const encuestaLista = document.getElementById("encuesta-lista");
const encuestaStatus = document.getElementById("encuesta-status");

// Cuenta regresiva
const cdContenedor = document.getElementById("countdown");
const cdFin = document.getElementById("countdown-fin");
const cdDias = document.getElementById("cd-dias");
const cdHoras = document.getElementById("cd-horas");
const cdMinutos = document.getElementById("cd-minutos");
const cdSegundos = document.getElementById("cd-segundos");

// ==========================================
// 2. UTILIDADES COMPARTIDAS
// ==========================================

/**
 * Crea un elemento con clase y texto opcionales.
 * Usa textContent: lo que escriba un invitado nunca se interpreta como HTML (seguro contra XSS).
 */
function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/** Crea un enlace que abre en pestaña nueva de forma segura. */
function crearEnlaceExterno(clase, href, texto) {
  const enlace = el("a", clase, texto);
  enlace.href = href;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  return enlace;
}

/** Número decimal al azar entre min y max. */
function aleatorio(min, max) {
  return Math.random() * (max - min) + min;
}

/** Escribe un mensaje de éxito o error en un nodo (el CSS lo colorea según data-error). */
function mostrarEstado(nodo, texto, esError = false) {
  if (!nodo) return;
  nodo.textContent = texto;
  nodo.dataset.error = String(esError);
}

/** Solo acepta URLs http/https (evita enlaces peligrosos como javascript: o data:). */
function urlSegura(valor) {
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Normaliza un nombre para compararlo sin importar mayúsculas, acentos ni espacios de más:
 * "Beto", "beto " y "BÉTO" dan la misma clave.
 */
function claveNombre(nombre) {
  return String(nombre)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Evita volver a pintar (y reanimar) una lista si los datos no cambiaron.
 * Devuelve true solo la primera vez o cuando los datos son distintos.
 */
const firmas = {};
function huboCambios(clave, datos) {
  const firma = JSON.stringify(datos);
  if (firmas[clave] === firma) return false;
  firmas[clave] = firma;
  return true;
}

// ---- localStorage (con protección por si el navegador lo bloquea) ----

/** Lee un texto guardado; null si no existe. */
function leerLocal(clave) {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

/** Guarda un texto; si el valor es null, lo borra. */
function guardarLocal(clave, valor) {
  try {
    if (valor === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento disponible: la página sigue funcionando
  }
}

// ==========================================
// 3. CONEXIÓN CON SUPABASE
// ==========================================

/** Detecta claves privadas por error: nunca deben estar en una página pública. */
function claveEsPrivada(clave) {
  if (clave.startsWith("sb_secret_")) return true;
  try {
    return JSON.parse(atob(clave.split(".")[1])).role === "service_role";
  } catch {
    return false;
  }
}

const claveConFormato = SUPABASE_KEY.startsWith("sb_") || SUPABASE_KEY.startsWith("eyJ");
if (claveConFormato && claveEsPrivada(SUPABASE_KEY)) {
  console.error("¡Esa es una clave PRIVADA! Usa la publishable y cambia la que pegaste.");
}
const supabaseListo = claveConFormato && !claveEsPrivada(SUPABASE_KEY);

/** Cabeceras de cada petición. */
function cabecerasSupabase(prefer) {
  const cabeceras = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
  // Las claves nuevas (sb_...) NO son JWT: solo van en "apikey".
  // Mandarlas también en Authorization provoca el error "Invalid JWT".
  if (!SUPABASE_KEY.startsWith("sb_")) cabeceras.Authorization = `Bearer ${SUPABASE_KEY}`;
  if (prefer) cabeceras.Prefer = prefer;
  return cabeceras;
}

/** Petición genérica a la API de Supabase. Si falla, lanza un error con el código en .status */
async function supabase(ruta, { metodo = "GET", cuerpo, prefer } = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    method: metodo,
    headers: cabecerasSupabase(prefer),
    body: cuerpo ? JSON.stringify(cuerpo) : undefined
  });

  if (!res.ok) {
    const error = new Error(`Supabase respondió ${res.status}`);
    error.status = res.status;
    throw error;
  }

  const texto = await res.text();
  return texto ? JSON.parse(texto) : null;
}

/** Agrega una fila a una tabla. */
const insertar = (tabla, fila) =>
  supabase(tabla, { metodo: "POST", cuerpo: fila, prefer: "return=minimal" });

/** Llama a una función de la base de datos (la encuesta usa dos). */
const rpc = (funcion, argumentos = {}) =>
  supabase(`rpc/${funcion}`, { metodo: "POST", cuerpo: argumentos });

// ==========================================
// 4. ESTADO COMPARTIDO (viene de Supabase)
// ==========================================
const estado = {
  dedicatorias: [], // de la más nueva a la más vieja
  apartados: {},    // { "regalo-1": "nombre de quien lo apartó" }
  votos: {}         // { clave_de_nombre: total de votos }
};

// ==========================================
// 5. DEDICATORIAS Y CONFIRMACIÓN POR WHATSAPP
// ==========================================

/** Trae las dedicatorias; solo repinta si cambió algo. */
async function cargarDedicatorias() {
  const datos = await supabase(
    "dedicatorias?select=nombre,mensaje,created_at&order=created_at.desc&limit=300"
  );
  if (!huboCambios("dedicatorias", datos)) return;

  estado.dedicatorias = datos;
  renderizarMuro();
  renderizarEncuesta(); // quien deja dedicatoria se suma como opción de la encuesta
}

/** Arma la tarjeta de una dedicatoria. */
function crearTarjetaDedicatoria(item) {
  const fecha = new Date(item.created_at).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short"
  });

  const tarjeta = el("article", "dedicatoria-card");
  tarjeta.append(
    el("h3", "dedicatoria-autor", item.nombre),
    el("p", "dedicatoria-texto", item.mensaje),
    el("small", "dedicatoria-fecha", fecha)
  );
  return tarjeta;
}

/** Pinta el muro (o el aviso de "aún no hay mensajes"). */
function renderizarMuro() {
  if (!muroGrid) return;
  muroGrid.replaceChildren(...estado.dedicatorias.map(crearTarjetaDedicatoria));
  muroEmpty.hidden = estado.dedicatorias.length > 0;
}

/** Abre WhatsApp con el mensaje prellenado hacia tu número. */
function abrirWhatsApp() {
  const texto = encodeURIComponent(WHATSAPP_MENSAJE);
  window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${texto}`, "_blank", "noopener");
}

/** Valida, abre WhatsApp, guarda la dedicatoria en Supabase y actualiza el muro. */
async function manejarEnvioFormulario(e) {
  e.preventDefault();

  const nombre = inputNombre.value.trim().slice(0, 50);
  const mensaje = inputMensaje.value.trim().slice(0, 500);

  if (!nombre || !mensaje) {
    mostrarEstado(formStatus, "Por favor escribe tu nombre y un mensaje para Fran.", true);
    return;
  }
  if (!supabaseListo) {
    mostrarEstado(formStatus, "El muro aún no está configurado.", true);
    return;
  }

  btnConfirmar.disabled = true;
  mostrarEstado(formStatus, "Enviando...");

  // WhatsApp se abre ANTES de cualquier espera: así el navegador no lo bloquea como pop-up
  abrirWhatsApp();

  try {
    await insertar("dedicatorias", { nombre, mensaje });
    rsvpForm.reset();
    mostrarEstado(formStatus, "¡Listo! Tu asistencia quedó confirmada y tu mensaje ya está en el muro.");
    await cargarDedicatorias();
  } catch (error) {
    console.error(error);
    mostrarEstado(formStatus, "No se pudo guardar tu mensaje en el muro. Intenta de nuevo.", true);
  } finally {
    btnConfirmar.disabled = false;
  }
}

function iniciarFormulario() {
  if (rsvpForm) rsvpForm.addEventListener("submit", manejarEnvioFormulario);
}

// ==========================================
// 6. MESA DE REGALOS
// ==========================================

/** Convierte 1299 en "$1,299" (pesos mexicanos, sin decimales). */
function formatearPrecio(valor) {
  if (typeof valor !== "number") return "";
  return valor.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
  });
}

/** Dominio de la tienda para el texto "Ver en amazon.com.mx". */
function nombreTienda(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Recuadro 🎁 que reemplaza a la imagen cuando falta o no carga. */
function crearPlaceholderRegalo() {
  const recuadro = el("div", "regalo-imagen regalo-imagen--vacia", "🎁");
  recuadro.setAttribute("role", "img");
  recuadro.setAttribute("aria-label", "Imagen no disponible");
  return recuadro;
}

/** Imagen del producto; si el enlace está roto o la tienda bloquea el acceso, muestra el recuadro. */
function crearImagenRegalo(item) {
  const src = urlSegura(item.imagen);
  if (!src) return crearPlaceholderRegalo();

  const img = el("img", "regalo-imagen");
  img.alt = item.titulo;
  img.loading = "lazy";
  img.decoding = "async";
  // Evita que algunas tiendas bloqueen la imagen por el origen de la página
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => img.replaceWith(crearPlaceholderRegalo()), { once: true });
  img.src = src;
  return img;
}

/** Trae los regalos apartados; solo repinta si cambió algo. */
async function cargarRegalos() {
  const filas = await supabase("regalos_apartados?select=regalo_id,apartado_por");
  const apartados = Object.fromEntries(filas.map((f) => [f.regalo_id, f.apartado_por]));
  if (!huboCambios("regalos", apartados)) return;

  estado.apartados = apartados;
  renderizarRegalos();
}

/** Pide el nombre de quien regala y aparta el regalo. Si alguien se adelantó, avisa. */
async function apartarRegalo(item) {
  if (!supabaseListo) {
    alert("La mesa de regalos aún no está configurada.");
    return;
  }

  const respuesta = prompt(`¿Quién le va a regalar "${item.titulo}" a Fran?`);
  const nombre = respuesta ? respuesta.trim().slice(0, 50) : "";
  if (!nombre) return;

  try {
    await insertar("regalos_apartados", { regalo_id: item.id, apartado_por: nombre });
  } catch (error) {
    if (error.status === 409) {
      alert("Alguien se te adelantó: ese regalo ya está apartado.");
    } else {
      console.error(error);
      alert("No se pudo apartar el regalo. Intenta de nuevo.");
    }
  }

  cargarRegalos().catch(console.error);
}

/** Arma la tarjeta de un regalo. */
function crearTarjetaRegalo(item) {
  const quienLoAparto = estado.apartados[item.id];
  const estaApartado = Boolean(quienLoAparto);
  const linkProducto = urlSegura(item.link);

  const tarjeta = el("article", estaApartado ? "regalo-card apartado" : "regalo-card");

  // Imagen (clicable si hay enlace al producto)
  let media = crearImagenRegalo(item);
  if (linkProducto) {
    const enlaceImagen = crearEnlaceExterno("regalo-media", linkProducto);
    enlaceImagen.setAttribute("aria-label", `Ver ${item.titulo} en la tienda`);
    enlaceImagen.appendChild(media);
    media = enlaceImagen;
  }
  tarjeta.append(media, el("h3", "regalo-titulo", item.titulo));

  const precioTexto = formatearPrecio(item.precio);
  if (precioTexto) tarjeta.append(el("p", "regalo-precio", precioTexto));

  if (linkProducto) {
    tarjeta.append(
      crearEnlaceExterno("regalo-link", linkProducto, `Ver en ${nombreTienda(linkProducto)}`)
    );
  }

  tarjeta.append(
    el("p", "regalo-estado", estaApartado ? `Apartado por: ${quienLoAparto}` : "Disponible")
  );

  const boton = el("button", "btn btn-regalo", estaApartado ? "Ya lo apartaron" : "Regalar esto");
  boton.type = "button";
  boton.disabled = estaApartado;
  boton.addEventListener("click", () => apartarRegalo(item));
  tarjeta.append(boton);

  return tarjeta;
}

/** Pinta toda la mesa de regalos. */
function renderizarRegalos() {
  if (regalosGrid) regalosGrid.replaceChildren(...CATALOGO_REGALOS.map(crearTarjetaRegalo));
}

// ==========================================
// 7. ENCUESTA: ¿QUIÉN SE PONE MÁS PEDO?
// ==========================================

/** Opciones = la inicial + cada persona única que dejó una dedicatoria (sin repetidos). */
function obtenerOpcionesEncuesta() {
  const inicial = {
    clave: claveNombre(ENCUESTA_OPCION_INICIAL),
    nombre: ENCUESTA_OPCION_INICIAL
  };
  const opciones = [inicial];
  const vistas = new Set([inicial.clave]);

  // Las dedicatorias van de la más nueva a la más vieja; se invierte
  // para que los candidatos queden en orden de llegada
  [...estado.dedicatorias].reverse().forEach(({ nombre }) => {
    const clave = claveNombre(nombre);
    if (!clave || vistas.has(clave)) return;
    vistas.add(clave);
    opciones.push({ clave, nombre: nombre.trim() });
  });

  return opciones.slice(0, ENCUESTA_MAX_OPCIONES);
}

/** Identificador anónimo de este dispositivo: permite un voto por persona. */
function obtenerVotanteId() {
  let id = leerLocal(CLAVES_LOCALES.votante);
  if (!id) {
    id = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    guardarLocal(CLAVES_LOCALES.votante, id);
  }
  return id;
}

/** Trae el conteo de votos; solo repinta si cambió algo. */
async function cargarVotos() {
  const filas = await rpc("conteo_votos");
  const votos = Object.fromEntries((filas || []).map((f) => [f.clave, Number(f.total)]));
  if (!huboCambios("votos", votos)) return;

  estado.votos = votos;
  renderizarEncuesta();
}

/** Un voto por dispositivo: tocar otra opción lo cambia, tocar la misma lo retira. */
async function votarEncuesta(clave) {
  if (!supabaseListo) {
    mostrarEstado(encuestaStatus, "La encuesta aún no está configurada.", true);
    return;
  }

  const retirar = leerLocal(CLAVES_LOCALES.miVoto) === clave;

  try {
    await rpc("votar", { p_voter: obtenerVotanteId(), p_opcion: retirar ? "" : clave });
    guardarLocal(CLAVES_LOCALES.miVoto, retirar ? null : clave);
    await cargarVotos();
    renderizarEncuesta(); // por si el conteo no cambió pero sí tu selección
  } catch (error) {
    console.error(error);
    mostrarEstado(encuestaStatus, "No se pudo registrar tu voto. Intenta de nuevo.", true);
  }
}

/** Arma el botón de una opción con su barra de porcentaje. */
function crearOpcionEncuesta(opcion, { total, maximo, miVoto }) {
  const cantidad = estado.votos[opcion.clave] || 0;
  const porcentaje = total > 0 ? Math.round((cantidad / total) * 100) : 0;
  const esMio = miVoto === opcion.clave;
  const lidera = maximo > 0 && cantidad === maximo;

  const boton = el("button", "encuesta-opcion");
  boton.type = "button";
  boton.classList.toggle("votada", esMio);
  boton.classList.toggle("lider", lidera);
  boton.setAttribute("aria-pressed", String(esMio));

  const barra = el("span", "encuesta-barra");
  barra.style.width = `${porcentaje}%`;

  boton.append(
    barra,
    el("span", "encuesta-nombre", (lidera ? "🍻 " : "") + opcion.nombre),
    el("span", "encuesta-conteo", `${cantidad} ${cantidad === 1 ? "voto" : "votos"} · ${porcentaje}%`)
  );
  boton.addEventListener("click", () => votarEncuesta(opcion.clave));
  return boton;
}

/** Pinta la encuesta completa; 🍻 para quien va ganando. */
function renderizarEncuesta() {
  if (!encuestaLista) return;

  const opciones = obtenerOpcionesEncuesta();
  const miVoto = leerLocal(CLAVES_LOCALES.miVoto);
  const conteos = opciones.map((o) => estado.votos[o.clave] || 0);
  const total = conteos.reduce((suma, n) => suma + n, 0);
  const maximo = Math.max(0, ...conteos);

  encuestaLista.replaceChildren(
    ...opciones.map((o) => crearOpcionEncuesta(o, { total, maximo, miVoto }))
  );

  const elegido = opciones.find((o) => o.clave === miVoto);
  mostrarEstado(
    encuestaStatus,
    elegido
      ? `Votaste por ${elegido.nombre}. Toca otra opción para cambiar tu voto, o la misma para retirarlo.`
      : "Toca un nombre para votar."
  );
}

// ==========================================
// 8. CUENTA REGRESIVA
// ==========================================

/** Actualiza los cuadros cada segundo; al llegar a cero los oculta y muestra el aviso final. */
function iniciarCuentaRegresiva() {
  if (!cdContenedor) return;

  const dosDigitos = (n) => String(n).padStart(2, "0");

  const actualizar = () => {
    const restante = FECHA_FIESTA.getTime() - Date.now();

    if (restante <= 0) {
      cdContenedor.hidden = true;
      cdFin.hidden = false;
      clearInterval(temporizador);
      return;
    }

    const totalSeg = Math.floor(restante / 1000);
    cdDias.textContent = dosDigitos(Math.floor(totalSeg / 86400));
    cdHoras.textContent = dosDigitos(Math.floor((totalSeg % 86400) / 3600));
    cdMinutos.textContent = dosDigitos(Math.floor((totalSeg % 3600) / 60));
    cdSegundos.textContent = dosDigitos(totalSeg % 60);
  };

  const temporizador = setInterval(actualizar, 1000);
  actualizar();
}

// ==========================================
// 9. EFECTOS VISUALES
// ==========================================

/**
 * Atardecer progresivo: --sunset va de 0 (arriba) a 1 (al final de la página).
 * Pasado el 30 % se agrega la clase "atardecer", que cambia el texto a blanco.
 */
function iniciarAtardecer() {
  const UMBRAL_TEXTO_BLANCO = 0.3;
  const raiz = document.documentElement;
  let pendiente = false;

  const actualizar = () => {
    const maxScroll = raiz.scrollHeight - window.innerHeight;
    const progreso = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    const valor = Math.min(1, Math.max(0, progreso));

    raiz.style.setProperty("--sunset", valor.toFixed(3));
    raiz.classList.toggle("atardecer", valor > UMBRAL_TEXTO_BLANCO);
    pendiente = false;
  };

  // requestAnimationFrame evita recalcular en cada pixel de scroll
  const alHacerScroll = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(actualizar);
  };

  window.addEventListener("scroll", alHacerScroll, { passive: true });
  window.addEventListener("resize", alHacerScroll);
  actualizar();
}

/** Las secciones aparecen (una sola vez) al entrar en pantalla. */
function iniciarAparicionSecciones() {
  if (!("IntersectionObserver" in window)) return; // sin soporte: todo queda visible

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("is-visible");
        observador.unobserve(entrada.target); // anima solo una vez
      });
    },
    // threshold 0: una sección muy alta (muchas dedicatorias) nunca llegaría a un % fijo
    { threshold: 0, rootMargin: "0px 0px -8% 0px" }
  );

  document.querySelectorAll("main .section").forEach((seccion) => {
    seccion.classList.add("reveal"); // la clase la pone JS: si falla, todo sigue visible
    observador.observe(seccion);
  });
}

/** Reparte PNGs al azar por el fondo, con tamaño, giro, opacidad y flotado distintos. */
function crearDecoracion() {
  const capa = document.getElementById("decor");
  if (!capa || DECORACIONES.length === 0) return;

  const total = window.innerWidth < 600 ? DECOR_CANTIDAD_MOVIL : DECOR_CANTIDAD;

  for (let i = 0; i < total; i++) {
    const img = el("img", "decor-item");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";

    img.style.width = `${aleatorio(60, 150).toFixed(0)}px`;
    img.style.left = `${aleatorio(0, 90).toFixed(1)}%`;
    // Reparto vertical por franjas, para que no se amontonen en un solo tramo
    img.style.top = `${(((i + Math.random() * 0.8) / total) * 96).toFixed(1)}%`;
    img.style.setProperty("--rot", `${aleatorio(-25, 25).toFixed(0)}deg`);
    img.style.setProperty("--op", aleatorio(0.35, 0.7).toFixed(2));
    img.style.setProperty("--dur", `${aleatorio(6, 11).toFixed(1)}s`);
    img.style.animationDelay = `-${aleatorio(0, 8).toFixed(1)}s`;

    // Si una ruta está mal, simplemente no se muestra
    img.addEventListener("error", () => img.remove(), { once: true });
    img.src = DECORACIONES[i % DECORACIONES.length];

    capa.appendChild(img);
  }
}

/** Mapa 360°: en pantallas táctiles, un toque lo activa para que no atrape el scroll de la página. */
function iniciarMapaTactil() {
  const envoltorio = document.querySelector(".map-wrapper");
  if (!envoltorio || !window.matchMedia("(hover: none)").matches) return;

  const cubierta = el("button", "map-cubierta", "👆 Toca para explorar el mapa");
  cubierta.type = "button";
  cubierta.addEventListener("click", () => cubierta.remove());
  envoltorio.append(cubierta);
}

// ==========================================
// 10. ARRANQUE
// ==========================================

/** Recarga los tres datos compartidos; un fallo en uno no detiene a los demás. */
async function refrescarDatos() {
  if (!supabaseListo) return;

  const resultados = await Promise.allSettled([
    cargarDedicatorias(),
    cargarRegalos(),
    cargarVotos()
  ]);
  resultados.forEach((r) => {
    if (r.status === "rejected") console.error(r.reason);
  });
}

function iniciar() {
  // Efectos y cuenta regresiva
  iniciarCuentaRegresiva();
  iniciarAtardecer();
  iniciarAparicionSecciones();
  crearDecoracion();
  iniciarMapaTactil();

  // Interacción
  iniciarFormulario();

  // Primer pintado con lo que ya se sabe (luego llegan los datos del servidor)
  renderizarMuro();
  renderizarRegalos();
  renderizarEncuesta();

  if (!supabaseListo) {
    console.warn("Supabase sin configurar: pega tu clave publishable en SUPABASE_KEY.");
    return;
  }

  // Datos compartidos: al abrir, cada 30 s y al volver a la pestaña
  refrescarDatos();
  setInterval(() => {
    if (!document.hidden) refrescarDatos();
  }, INTERVALO_REFRESCO_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refrescarDatos();
  });
}

document.addEventListener("DOMContentLoaded", iniciar);