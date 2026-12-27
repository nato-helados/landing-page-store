import { NEGOCIO, MENU, RUTAS, wa } from './datos.js';
import { grafo } from './seo.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const I = {
  bolsa: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', cerrar: '<path d="m6 6 12 12M18 6 6 18"/>', abajo: '<path d="m7 10 5 5 5-5"/>',
  izq: '<path d="m14 6-6 6 6 6"/>', der: '<path d="m10 6 6 6-6 6"/>', pausa: '<path d="M9 6v12M15 6v12"/>', sigue: '<path d="m9 6 9 6-9 6V6Z"/>',
  candado: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', libro: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1V5ZM12 6v13"/>',
  buscar: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>', whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8.2 18.800L4 20Z"/><path d="M9 9c0 3.5 2.5 6 6 6l1-1.8-2.2-1-1 .9c-.8-.4-1.5-1.1-1.9-1.900l.9-1L10.8 8 9 9Z"/>',
};
export const icono = (n) => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;

const enlaceMenu = (ruta) => ([t, href, sub]) => {
  const aqui = (h) => (h === ruta ? ' aria-current="page"' : '');
  if (!sub) return `<li><a href="${href}"${aqui(href)}>${t}</a></li>`;
  const id = 'sub-' + t.toLowerCase();
  return `<li class="con-sub"><button type="button" aria-expanded="false" aria-controls="${id}"${sub.some(([, h]) => h === ruta) ? ' class="activo"' : ''}>${t}${icono('abajo')}</button><ul id="${id}">${sub.map(([st, h]) => `<li><a href="${h}"${aqui(h)}>${st}</a></li>`).join('')}</ul></li>`;
};

const cabecera = (ruta) => `<a class="salto" href="#contenido">Ir al contenido</a>
<header class="cabecera"><div class="ancho cabecera__fila">
<a class="marca" href="/" aria-label="${NEGOCIO.nombre}, inicio"><img src="/assets/img/logo.svg" alt="" width="64" height="64"></a>
<nav class="menu" id="menu" aria-label="Principal"><ul>${MENU.map(enlaceMenu(ruta)).join('')}</ul></nav>
<div class="cabecera__fin"><button type="button" class="pedido-btn" data-abrir="pedido" aria-label="Mi pedido">${icono('bolsa')}<span>Mi pedido</span><b data-cuenta hidden>0</b></button>
<button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menú">${icono('menu')}</button></div>
</div></header>`;

const pie = () => `<footer class="pie"><div class="ancho pie__cols">
<div class="pie__marca"><img src="/assets/img/logo.svg" alt="Logo de ${NEGOCIO.nombre}" width="96" height="96" loading="lazy"><p>Sabor que se siente, hecho a mano.</p>
<a class="libro-enlace" href="${RUTAS.libro}">${icono('libro')}<span>Libro de Reclamaciones</span></a></div>
<div><h2>Pedidos</h2><ul>${NEGOCIO.telefonos.map(([t, n]) => `<li><a href="tel:${n}">${t}</a></li>`).join('')}<li><a href="mailto:${NEGOCIO.correo}">${NEGOCIO.correo}</a></li><li><a href="${wa('Hola Nato Helados, tengo una consulta.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a></li></ul></div>
<div><h2>Dónde estamos</h2><ul><li><a href="${NEGOCIO.mapa}" target="_blank" rel="noopener">${NEGOCIO.calle}, ${NEGOCIO.distrito}, Lima</a></li><li><a href="${NEGOCIO.mapaModulo}" target="_blank" rel="noopener">Módulo Santa Clara, Qhatu Plaza, Ate</a></li></ul></div>
<div><h2>Explora</h2><ul>${[['Sabores', RUTAS.helados], ['Por mayor', RUTAS.mayor], ['Provincias', RUTAS.provincias], ['Catering', RUTAS.catering], ['Maquila', RUTAS.maquila], ['Visita guiada', RUTAS.visita]].map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
<div><h2>Síguenos</h2><ul>${NEGOCIO.redes.map(([t, h]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></div>
</div><div class="ancho pie__legal"><p>${NEGOCIO.razonSocial}, RUC ${NEGOCIO.ruc}</p><p>Precios en soles por bandeja. Imágenes referenciales.</p><p>© ${new Date().getFullYear()} ${NEGOCIO.nombre}</p><p><a href="${RUTAS.privacidad}">Privacidad</a></p><p><button type="button" data-galletas-abrir>Preferencias de cookies</button></p></div></footer>`;

const flotantes = () => `<button type="button" class="admin-btn" data-admin aria-label="Ingreso de administrador" title="Administrador">${icono('candado')}</button>
<a class="wa-btn" href="${wa('Hola Nato Helados, tengo una consulta.')}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${icono('whatsapp')}</a>
<dialog class="cajon" id="pedido" aria-labelledby="pedido-t"><div class="cajon__cab"><h2 id="pedido-t">Mi pedido</h2><button type="button" class="x" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button></div><div data-pedido></div></dialog>
<dialog class="ventana" id="presentaciones" aria-labelledby="pres-t"><button type="button" class="x" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button><div data-presentaciones></div></dialog>
<dialog class="visor" id="visor" aria-label="Fotos"><button type="button" class="x" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button><button type="button" class="visor__p" data-foto="-1" aria-label="Foto anterior">${icono('izq')}</button><figure><img alt="" data-visor-img><figcaption data-visor-txt></figcaption></figure><button type="button" class="visor__s" data-foto="1" aria-label="Foto siguiente">${icono('der')}</button></dialog>
<div class="aviso" role="status" aria-live="polite" data-aviso></div>
<div class="galletas" data-galletas hidden><p>Guardamos los sabores de tu pedido en este navegador para que no los pierdas. No usamos cookies de publicidad. <a href="${RUTAS.privacidad}">Ver aviso de privacidad</a></p><div><button type="button" class="btn btn--linea" data-galletas-no>Rechazar</button><button type="button" class="btn" data-galletas-si>Aceptar</button></div></div>`;

/** Arma la página completa. `p`: { ruta, titulo, meta, cuerpo, datos: [json-ld], noindex, clase } */
export function pagina(p, { origen, v }) {
  const url = origen + p.ruta;
  const img = origen + (p.imagen || '/assets/img/compartir.jpg');
  return `<!doctype html>
<html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titulo)}</title><meta name="description" content="${esc(p.meta)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${NEGOCIO.nombre}"><meta property="og:locale" content="es_PE"><meta property="og:title" content="${esc(p.titulo)}"><meta property="og:description" content="${esc(p.meta)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#068744"><link rel="icon" href="/assets/img/logo.svg" type="image/svg+xml"><link rel="icon" href="/assets/img/icono-192.png" sizes="192x192"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/manifiesto.webmanifest">
<link rel="preload" href="/assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/css/styles.css?v=${v}">
<script type="application/ld+json">${JSON.stringify(grafo(p, origen)).replace(/</g, '\\u003c')}</script>
</head><body class="${p.clase || ''}">${cabecera(p.ruta)}<main id="contenido">${p.cuerpo}</main>${pie()}${flotantes()}<script src="/js/app.js?v=${v}" defer></script></body></html>`;
}
export const migas = (lista) => `<nav class="migas ancho" aria-label="Ruta"><ol>${lista.map(([t, h], i) => (i < lista.length - 1 ? `<li><a href="${h}">${esc(t)}</a></li>` : `<li aria-current="page">${esc(t)}</li>`)).join('')}</ol></nav>`;
