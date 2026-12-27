// Web de Nato Helados: arma las páginas con los datos de D1 y atiende la API.
import respaldo from './catalogo-base.js';
import { pagina } from './plantilla.js';
import { inicio, catalogo, sabor, ficha, nosotros, mayor, provincias, privacidad, noEncontrada } from './paginas.js';
import { paginaLibro, paginaHoja } from './reclamos.js';
import { FICHAS, RUTAS, LITROS, NEGOCIO } from './datos.js';
import { sitemap, robots, llms } from './seo.js';
import { svgDesdeRuta, rutaArte } from './arte.js';
import { api } from './api.js';
import VERSION from './version.js'; // la escribe scripts/build_page.py cuando cambian css o js

let memoria = null; // catálogo en memoria por 30 s, para no leer la base en cada visita

/** Carga inicial: si la tabla de sabores está vacía, la llena una sola vez con el catálogo base. */
async function sembrar(env) {
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM sabores').first();
  if (n) return false;
  const c = Object.keys(respaldo[0]);
  await env.DB.prepare(`INSERT OR IGNORE INTO sabores (${c.join(',')}) SELECT ${c.map((k) => `json_extract(value, '$.${k}')`).join(',')} FROM json_each(?)`).bind(JSON.stringify(respaldo)).run();
  return true;
}

async function datos(env) {
  if (memoria && memoria.hasta > Date.now()) return memoria.d;
  let sabores = respaldo, aj = { sabor_mes: 'PANT', descuento_mayor: '20' }, vivo = false;
  try {
    const leer = () => env.DB.batch([env.DB.prepare('SELECT * FROM sabores WHERE visible = 1'), env.DB.prepare('SELECT clave, valor FROM ajustes')]);
    let [s, a] = await leer();
    if (!s.results.length && (await sembrar(env))) [s, a] = await leer();
    if (s.results.length) { sabores = s.results; aj = { ...aj, ...Object.fromEntries(a.results.map((x) => [x.clave, x.valor])) }; vivo = true; }
  } catch (e) { console.error('D1 no respondió, se usa el catálogo de respaldo:', e.message); }
  const d = { sabores, saborMes: aj.sabor_mes, descuento: Number(aj.descuento_mayor), total: sabores.length, peruanos: sabores.filter((s) => s.peruano).length, precioMin: Math.min(...sabores.map((s) => s.precio)) };
  memoria = { d, hasta: Date.now() + (vivo ? 30e3 : 5e3) };
  return d;
}

const SEGURIDAD = {
  'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
};
const html = (t, estado = 200, extra = {}) => new Response(t, { status: estado, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', ...SEGURIDAD, ...extra } });
const texto = (t, tipo, seg = 3600) => new Response(t, { headers: { 'content-type': tipo + '; charset=utf-8', 'cache-control': `public, max-age=${seg}`, 'x-content-type-options': 'nosniff' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origen = (env.SITIO || url.origin).replace(/\/$/, ''), v = VERSION;
    let ruta = url.pathname;
    try {
      if (ruta === '/api/catalogo' && req.method === 'GET') {
        const d = await datos(env);
        return new Response(JSON.stringify({ litros: LITROS, whatsapp: NEGOCIO.whatsapp, descuento: d.descuento, sabores: Object.fromEntries(d.sabores.map((s) => [s.codigo, { nombre: s.nombre, slug: s.slug, precio: s.precio, img: s.foto || rutaArte(s) }])) }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' } });
      }
      if (ruta.startsWith('/api/')) return await api(req, env, url, () => { memoria = null; });
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Método no permitido', { status: 405, headers: { allow: 'GET, HEAD' } });
      const arte = svgDesdeRuta(ruta);
      if (arte) return new Response(arte, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=31536000, immutable' } });
      if (ruta === '/robots.txt') return texto(robots(origen), 'text/plain');
      if (ruta === '/sitemap.xml' || ruta === '/llms.txt') { const d = await datos(env); return ruta === '/llms.txt' ? texto(llms(origen, d.sabores, d.descuento), 'text/plain', 600) : texto(sitemap(origen, d.sabores), 'application/xml', 600); }
      if (ruta === '/index.html') return Response.redirect(url.origin + '/', 301);
      if (!ruta.endsWith('/')) { if (/\.[a-z0-9]+$/i.test(ruta)) return html(pagina(noEncontrada(), { origen, v }), 404); return Response.redirect(url.origin + ruta + '/' + url.search, 301); }

      let p = null;
      const hoja = /^\/libro-de-reclamaciones\/hoja\/([0-9a-f]{40})\/$/.exec(ruta);
      if (hoja) {
        const r = await env.DB.prepare('SELECT * FROM reclamos WHERE acceso = ?').bind(hoja[1]).first();
        if (r) return html(pagina(paginaHoja(r), { origen, v }), 200, { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
      } else if (ruta === '/') p = inicio(await datos(env));
      else if (ruta === RUTAS.helados) p = catalogo(await datos(env));
      else if (ruta === RUTAS.nosotros) p = nosotros();
      else if (ruta === RUTAS.mayor) p = mayor(await datos(env));
      else if (ruta === RUTAS.provincias) p = provincias(await datos(env));
      else if (ruta === RUTAS.libro) p = paginaLibro();
      else if (ruta === RUTAS.privacidad) p = privacidad();
      else if (ruta.startsWith(RUTAS.helados)) { const d = await datos(env), s = d.sabores.find((x) => ruta === `${RUTAS.helados}${x.slug}/`); if (s) p = sabor(d, s); }
      else { const f = Object.values(FICHAS).find((x) => x.ruta === ruta); if (f) p = ficha(f); }
      return p ? html(pagina(p, { origen, v })) : html(pagina(noEncontrada(), { origen, v }), 404);
    } catch (e) {
      console.error(e.stack || e);
      return ruta.startsWith('/api/') ? new Response('{"error":"Algo falló de nuestro lado. Vuelve a intentar."}', { status: 500, headers: { 'content-type': 'application/json' } }) : new Response('Algo falló de nuestro lado. Vuelve a intentar en un momento.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
};
