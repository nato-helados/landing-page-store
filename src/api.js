// API de la web: panel de admin y Libro de Reclamaciones.
import { validar, sumarHabiles, fechaLima, PLAZO } from './reclamos.js';
import { MOTIVOS } from './arte.js';

const json = (d, estado = 200, extra = {}) => new Response(JSON.stringify(d), { status: estado, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const falla = (error, estado = 400, mas = {}) => json({ error, ...mas }, estado);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const azar = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const iguales = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

const COOKIE = '__Host-nato';
const HORAS = 8;
const cookie = (v, seg) => ({ 'set-cookie': `${COOKIE}=${v}; Path=/; Max-Age=${seg}; HttpOnly; Secure; SameSite=Strict` });
const leerCookie = (req) => (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';

async function sesion(req, env) {
  const t = leerCookie(req);
  if (!/^[0-9a-f]{64}$/.test(t)) return null;
  return env.DB.prepare('SELECT usuario FROM sesiones WHERE token_hash = ? AND vence > ?').bind(await sha(t), Date.now()).first();
}
/** Cuenta intentos por origen. Devuelve true si ya pasó el límite. */
async function excede(env, req, accion, tope, minutos) {
  const origen = accion + ':' + (await sha((req.headers.get('cf-connecting-ip') || 'local') + '|nato')).slice(0, 24);
  const r = await env.DB.prepare('SELECT COUNT(*) n FROM intentos WHERE origen = ? AND momento > ?').bind(origen, Date.now() - minutos * 6e4).first();
  if (r.n >= tope) return true;
  await env.DB.batch([env.DB.prepare('INSERT INTO intentos (origen, momento) VALUES (?, ?)').bind(origen, Date.now()), env.DB.prepare('DELETE FROM intentos WHERE momento < ?').bind(Date.now() - 864e5)]);
  return false;
}

const TIPOS = ['crema', 'agua', 'vegetal'];
/** Revisa los campos de un sabor que llegan del panel. */
function revisarSabor(b, nuevo) {
  const c = {};
  const txt = (k, max, obliga) => {
    if (b[k] === undefined) { if (obliga && nuevo) throw `Falta ${k}.`; return; }
    const v = String(b[k] ?? '').trim();
    if (obliga && !v) throw `Falta ${k}.`;
    if (v.length > max) throw `El campo ${k} admite hasta ${max} caracteres.`;
    c[k] = v || (obliga ? v : k === 'descripcion' ? '' : null);
  };
  const ent = (k, min, max) => { if (b[k] === undefined) return; const n = Number(b[k]); if (!Number.isInteger(n) || n < min || n > max) throw `Revisa ${k}: debe ser un número entero entre ${min} y ${max}.`; c[k] = n; };
  txt('nombre', 60, true); txt('descripcion', 160); txt('ingredientes', 400);
  ent('precio', 1, 5000); ent('stock', 0, 9999);
  for (const k of ['visible', 'peruano']) if (b[k] !== undefined) c[k] = b[k] ? 1 : 0;
  if (b.tipo !== undefined) { if (!TIPOS.includes(b.tipo)) throw 'Revisa el tipo.'; c.tipo = b.tipo; }
  if (b.color !== undefined) { if (!/^#[0-9a-f]{6}$/i.test(b.color)) throw 'Revisa el color.'; c.color = b.color.toUpperCase(); }
  if (b.motivos !== undefined) { const m = String(b.motivos).split(',').map((x) => x.trim()).filter(Boolean); if (!m.length || m.length > 2 || !m.every((x) => MOTIVOS.includes(x))) throw 'Elige uno o dos ingredientes de la lista.'; c.motivos = m.join(','); }
  if (b.nutricion !== undefined) {
    const n = {};
    for (const k of ['porcion', 'energia', 'grasas', 'saturadas', 'carbohidratos', 'azucares', 'proteinas', 'sodio']) { const v = String(b.nutricion?.[k] ?? '').trim().slice(0, 30); if (v) n[k] = v; }
    c.nutricion = Object.keys(n).length ? JSON.stringify(n) : null;
  }
  if (nuevo && (c.precio === undefined)) throw 'Falta precio.';
  return c;
}
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function api(req, env, url, alCambiar) {
  const ruta = url.pathname, met = req.method;
  if (!env.DB) return falla('La base de datos no está conectada.', 503);
  let b = {};
  if (met !== 'GET') {
    // Solo se aceptan cambios enviados desde la propia web.
    if (req.headers.get('origin') !== url.origin) return falla('Origen no permitido.', 403);
    if (!(req.headers.get('content-type') || '').startsWith('application/json')) return falla('Formato no permitido.', 415);
    if (Number(req.headers.get('content-length') || 0) > 40000) return falla('Demasiados datos.', 413);
    try { b = await req.json(); } catch { return falla('No se pudo leer la solicitud.'); }
    if (!b || typeof b !== 'object') return falla('No se pudo leer la solicitud.');
  }

  if (ruta === '/api/reclamos' && met === 'POST') {
    if (b.web) return falla('No se pudo registrar la hoja.');
    const v = validar(b);
    if (v.error) return falla(v.error, 422, { campo: v.campo });
    if (await excede(env, req, 'libro', 6, 60)) return falla('Registraste varias hojas en poco tiempo. Vuelve a intentar en una hora o escríbenos al correo.', 429);
    const fecha = fechaLima(), acceso = azar(20), r = v.r;
    const cols = ['nombre', 'domicilio', 'doc_tipo', 'doc_numero', 'telefono', 'correo', 'menor', 'apoderado', 'apoderado_domicilio', 'apoderado_telefono', 'apoderado_correo', 'bien', 'monto', 'descripcion', 'detalle', 'pedido', 'tipo'];
    const ins = await env.DB.prepare(`INSERT INTO reclamos (codigo, acceso, fecha, vence, ${cols.join(',')}) VALUES (?,?,?,?,${cols.map(() => '?').join(',')}) RETURNING numero`).bind('tmp-' + acceso, acceso, fecha, sumarHabiles(fecha, PLAZO), ...cols.map((k) => r[k] ?? null)).first();
    const codigo = `NH-${fecha.slice(0, 4)}-${String(ins.numero).padStart(6, '0')}`;
    await env.DB.prepare('UPDATE reclamos SET codigo = ? WHERE numero = ?').bind(codigo, ins.numero).run();
    return json({ codigo, hoja: `/libro-de-reclamaciones/hoja/${acceso}/` }, 201);
  }

  if (ruta === '/api/admin/entrar' && met === 'GET') {
    // La clave se deriva en el navegador; el servidor nunca la recibe en texto.
    const a = await env.DB.prepare('SELECT sal, iteraciones FROM administradores WHERE usuario = ?').bind((url.searchParams.get('u') || '').toLowerCase()).first();
    return json(a || { sal: (await sha('sal|' + url.searchParams.get('u'))).slice(0, 32), iteraciones: 600000 });
  }
  if (ruta === '/api/admin/entrar' && met === 'POST') {
    if (await excede(env, req, 'entrar', 6, 15)) return falla('Demasiados intentos. Espera 15 minutos.', 429);
    const a = await env.DB.prepare('SELECT usuario, verificador FROM administradores WHERE usuario = ?').bind(String(b.usuario || '').toLowerCase()).first();
    const ok = iguales(await sha(String(b.derivada || '')), a?.verificador || '0'.repeat(64));
    if (!a || !ok) return falla('Usuario o contraseña incorrectos.', 401);
    const t = azar(32);
    await env.DB.batch([env.DB.prepare('DELETE FROM sesiones WHERE vence < ?').bind(Date.now()), env.DB.prepare('INSERT INTO sesiones (token_hash, usuario, vence) VALUES (?,?,?)').bind(await sha(t), a.usuario, Date.now() + HORAS * 36e5)]);
    return json({ usuario: a.usuario }, 200, cookie(t, HORAS * 3600));
  }

  if (!ruta.startsWith('/api/admin/')) return falla('No existe.', 404);
  const yo = await sesion(req, env);
  if (!yo) return falla('Inicia sesión para continuar.', 401);

  if (ruta === '/api/admin/datos' && met === 'GET') {
    const [s, a, r] = await env.DB.batch([
      env.DB.prepare('SELECT codigo, slug, nombre, tipo, peruano, descripcion, precio, stock, visible, color, motivos, ingredientes, nutricion FROM sabores ORDER BY nombre COLLATE NOCASE'),
      env.DB.prepare('SELECT clave, valor FROM ajustes'),
      env.DB.prepare('SELECT * FROM reclamos ORDER BY respuesta_fecha IS NOT NULL, numero DESC LIMIT 200'),
    ]);
    return json({ usuario: yo.usuario, sabores: s.results, ajustes: Object.fromEntries(a.results.map((x) => [x.clave, x.valor])), reclamos: r.results, motivos: MOTIVOS, hoy: fechaLima() });
  }
  if (ruta === '/api/admin/salir' && met === 'POST') {
    await env.DB.prepare('DELETE FROM sesiones WHERE token_hash = ?').bind(await sha(leerCookie(req))).run();
    return json({ ok: true }, 200, cookie('', 0));
  }
  if (ruta === '/api/admin/clave' && met === 'POST') {
    const a = await env.DB.prepare('SELECT verificador FROM administradores WHERE usuario = ?').bind(yo.usuario).first();
    if (!iguales(await sha(String(b.actual || '')), a.verificador)) return falla('La contraseña actual no coincide.', 422);
    if (!/^[0-9a-f]{64}$/.test(b.nueva || '') || !/^[0-9a-f]{32}$/.test(b.sal || '') || !(b.iteraciones >= 300000)) return falla('No se pudo cambiar la contraseña.');
    await env.DB.batch([env.DB.prepare('UPDATE administradores SET sal = ?, iteraciones = ?, verificador = ? WHERE usuario = ?').bind(b.sal, b.iteraciones, await sha(b.nueva), yo.usuario), env.DB.prepare('DELETE FROM sesiones WHERE usuario = ? AND token_hash <> ?').bind(yo.usuario, await sha(leerCookie(req)))]);
    return json({ ok: true });
  }
  if (ruta === '/api/admin/ajustes' && met === 'POST') {
    const q = [];
    if (b.sabor_mes !== undefined) { if (b.sabor_mes && !(await env.DB.prepare('SELECT 1 FROM sabores WHERE codigo = ?').bind(b.sabor_mes).first())) return falla('Ese sabor no existe.', 422); q.push(['sabor_mes', b.sabor_mes]); }
    if (b.descuento_mayor !== undefined) { const n = Number(b.descuento_mayor); if (!Number.isInteger(n) || n < 0 || n > 60) return falla('El descuento debe estar entre 0 y 60.', 422); q.push(['descuento_mayor', String(n)]); }
    if (q.length) await env.DB.batch(q.map(([k, v]) => env.DB.prepare('INSERT INTO ajustes (clave, valor) VALUES (?1, ?2) ON CONFLICT (clave) DO UPDATE SET valor = ?2').bind(k, v)));
    alCambiar(); return json({ ok: true });
  }
  if (ruta === '/api/admin/sabores' && met === 'POST') {
    let c; try { c = revisarSabor(b, true); } catch (e) { return falla(String(e), 422); }
    const sl = slug(c.nombre);
    if (!sl) return falla('Escribe un nombre con letras.', 422);
    if (await env.DB.prepare('SELECT 1 FROM sabores WHERE slug = ?').bind(sl).first()) return falla('Ya existe un sabor con ese nombre.', 409);
    c.codigo = 'N' + azar(4).toUpperCase(); c.slug = sl;
    const k = Object.keys(c);
    await env.DB.prepare(`INSERT INTO sabores (${k.join(',')}) VALUES (${k.map(() => '?').join(',')})`).bind(...k.map((x) => c[x])).run();
    alCambiar(); return json({ codigo: c.codigo, slug: sl }, 201);
  }
  let m = /^\/api\/admin\/sabores\/([A-Z0-9]{2,12})$/.exec(ruta);
  if (m && met === 'PATCH') {
    let c; try { c = revisarSabor(b, false); } catch (e) { return falla(String(e), 422); }
    // El enlace (slug) no cambia al renombrar, para no perder posición en Google.
    const k = Object.keys(c);
    if (!k.length) return falla('No hay cambios.');
    const r = await env.DB.prepare(`UPDATE sabores SET ${k.map((x) => x + ' = ?').join(', ')}, actualizado = datetime('now') WHERE codigo = ?`).bind(...k.map((x) => c[x]), m[1]).run();
    if (!r.meta.changes) return falla('Ese sabor no existe.', 404);
    alCambiar(); return json({ ok: true });
  }
  m = /^\/api\/admin\/reclamos\/(\d+)$/.exec(ruta);
  if (m && met === 'PATCH') {
    const t = String(b.respuesta || '').trim();
    if (!t || t.length > 3000) return falla('Escribe la respuesta, hasta 3000 caracteres.', 422);
    const r = await env.DB.prepare('UPDATE reclamos SET respuesta = ?, respuesta_fecha = ? WHERE numero = ? AND respuesta_fecha IS NULL').bind(t, fechaLima(), Number(m[1])).run();
    return r.meta.changes ? json({ ok: true }) : falla('Esa hoja ya tiene respuesta.', 409);
  }
  return falla('No existe.', 404);
}
