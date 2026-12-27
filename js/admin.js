// Panel de administrador de Nato Helados. Se abre desde el candado de la esquina.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const TIPOS = { crema: 'Crema', agua: 'Al agua', vegetal: 'Leche vegetal' };
const NUTRI = [['porcion', 'Porción'], ['energia', 'Energía'], ['grasas', 'Grasas totales'], ['saturadas', 'Grasas saturadas'], ['carbohidratos', 'Carbohidratos'], ['azucares', 'Azúcares'], ['proteinas', 'Proteínas'], ['sodio', 'Sodio']];

/** Deriva la contraseña en el navegador. Al servidor solo viaja el resultado. */
async function derivar(clave, sal, iteraciones) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(sal.match(/../g), (h) => parseInt(h, 16)), iterations: iteraciones }, k, 256));
}
async function pedir(ruta, metodo = 'GET', cuerpo) {
  let r; try { r = await fetch(ruta, { method: metodo, headers: cuerpo ? { 'content-type': 'application/json' } : {}, body: cuerpo ? JSON.stringify(cuerpo) : undefined }); } catch { throw new Error('No hay conexión. Vuelve a intentar.'); }
  const d = await r.json().catch(() => ({ error: 'Algo falló. Vuelve a intentar.' }));
  if (!r.ok) { const e = new Error(d.error); e.estado = r.status; throw e; }
  return d;
}

let dlg, D, vista = 'sabores', buscado = '', soloSin = false;
export async function abrir() {
  if (!dlg) {
    document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="/css/admin.css${new URL(import.meta.url).search}">`);
    dlg = document.createElement('dialog'); dlg.className = 'panel'; dlg.setAttribute('aria-label', 'Panel de administrador'); document.body.append(dlg);
    dlg.addEventListener('click', alClic); dlg.addEventListener('submit', alEnviar); dlg.addEventListener('change', alCambiar);
    dlg.addEventListener('input', (e) => { if (e.target.matches('[data-q]')) { buscado = e.target.value; filas(); } });
  }
  try { await cargar(); } catch (e) { if (e.estado === 401) entrada(); else entrada(e.message); }
  if (!dlg.open) dlg.showModal();
}
const cargar = async () => { D = await pedir('/api/admin/datos'); pintar(); };
const X = '<button type="button" class="x" data-cerrar aria-label="Cerrar"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>';

function entrada(error = '') {
  dlg.classList.add('panel--chico');
  dlg.innerHTML = `${X}<form data-f="entrar"><h2>Administrador</h2><label class="campo"><span>Usuario</span><input name="usuario" autocomplete="username" autocapitalize="none" required></label><label class="campo"><span>Contraseña</span><input name="clave" type="password" autocomplete="current-password" required></label><p class="error" role="alert"${error ? '' : ' hidden'}>${esc(error)}</p><button class="btn">Ingresar</button></form>`;
}
const atrasado = (r) => !r.respuesta_fecha && r.vence < D.hoy;
function pintar() {
  dlg.classList.remove('panel--chico');
  const pend = D.reclamos.filter((r) => !r.respuesta_fecha).length;
  dlg.innerHTML = `<header class="panel__cab"><h2>Panel de Nato Helados</h2><nav>${[['sabores', 'Inventario y precios'], ['reclamos', `Reclamos${pend ? ` (${pend})` : ''}`], ['ajustes', 'Ajustes']].map(([k, t]) => `<button type="button" data-vista="${k}" aria-pressed="${k === vista}">${t}</button>`).join('')}</nav><button type="button" class="enlace" data-salir>Cerrar sesión</button>${X}</header><div class="panel__cuerpo" data-cuerpo></div><p class="panel__aviso" role="status" data-estado></p>`;
  const c = $('[data-cuerpo]', dlg);
  if (vista === 'sabores') {
    c.innerHTML = `<div class="panel__barra"><input type="search" placeholder="Buscar sabor" aria-label="Buscar sabor" data-q value="${esc(buscado)}"><label class="marca-ok"><input type="checkbox" data-sin${soloSin ? ' checked' : ''}><span>Solo sin stock</span></label><button type="button" class="btn btn--chico" data-nuevo>Agregar sabor</button></div><p class="fino">Los cambios se guardan solos y aparecen en la web en menos de un minuto. Con stock 0, el sabor queda "Por encargo".</p><div class="tabla-ancha"><table class="inv"><thead><tr><th>Nombre</th><th>Precio S/</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody data-filas></tbody></table></div>`;
    filas();
  } else if (vista === 'reclamos') {
    c.innerHTML = D.reclamos.length ? D.reclamos.map((r) => `<article class="recl${atrasado(r) ? ' recl--tarde' : ''}"><header><b>${esc(r.codigo)}</b> ${r.tipo === 'reclamo' ? 'Reclamo' : 'Queja'} de ${esc(r.nombre)}<span>${r.respuesta_fecha ? `Respondido el ${fecha(r.respuesta_fecha)}` : `${atrasado(r) ? 'Venció' : 'Responder hasta'} el ${fecha(r.vence)}`}</span></header><p>${esc(r.detalle)}</p><p><b>Pide:</b> ${esc(r.pedido)}</p><p class="fino">${esc(r.telefono)}, <a href="mailto:${esc(r.correo)}">${esc(r.correo)}</a>. <a href="/libro-de-reclamaciones/hoja/${esc(r.acceso)}/" target="_blank" rel="noopener">Ver hoja completa</a></p>${r.respuesta_fecha ? `<p><b>Respuesta:</b> ${esc(r.respuesta)}</p>` : `<form data-f="respuesta" data-n="${r.numero}"><label class="campo"><span>Respuesta y acciones tomadas</span><textarea name="respuesta" rows="3" maxlength="3000" required></textarea><small>Queda en la hoja y no se puede editar después. Envíala también al correo del cliente.</small></label><button class="btn btn--chico">Registrar respuesta</button></form>`}</article>`).join('') : '<p>No hay hojas registradas.</p>';
  } else {
    c.innerHTML = `<form class="ajustes" data-f="ajustes"><h3>Promociones</h3><label class="campo"><span>Sabor del mes</span><select name="sabor_mes"><option value="">Ninguno</option>${D.sabores.filter((s) => s.visible).map((s) => `<option value="${esc(s.codigo)}"${s.codigo === D.ajustes.sabor_mes ? ' selected' : ''}>${esc(s.nombre)}</option>`).join('')}</select></label><label class="campo"><span>Descuento por mayor (%)</span><input name="descuento_mayor" type="number" min="0" max="60" required value="${esc(D.ajustes.descuento_mayor)}"></label><button class="btn btn--chico">Guardar ajustes</button></form>
<form class="ajustes" data-f="clave"><h3>Cambiar contraseña</h3><input class="oculto" name="usuario" autocomplete="username" value="${esc(D.usuario)}" tabindex="-1" aria-hidden="true" readonly><label class="campo"><span>Contraseña actual</span><input name="actual" type="password" autocomplete="current-password" required></label><label class="campo"><span>Contraseña nueva</span><input name="nueva" type="password" autocomplete="new-password" minlength="10" required><small>Mínimo 10 caracteres.</small></label><button class="btn btn--chico">Cambiar contraseña</button></form>`;
  }
}
const fecha = (f) => f.split('-').reverse().join('/');
const plano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function filas() {
  const l = D.sabores.filter((s) => plano(s.nombre).includes(plano(buscado)) && (!soloSin || !s.stock));
  $('[data-filas]', dlg).innerHTML = l.map((s) => `<tr data-c="${esc(s.codigo)}"><td><input data-k="nombre" value="${esc(s.nombre)}" maxlength="60" aria-label="Nombre"></td><td><input data-k="precio" type="number" min="1" max="5000" inputmode="numeric" value="${s.precio}" aria-label="Precio de ${esc(s.nombre)}"></td><td><input data-k="stock" type="number" min="0" max="9999" inputmode="numeric" value="${s.stock}" aria-label="Stock de ${esc(s.nombre)}"></td><td><input data-k="visible" type="checkbox"${s.visible ? ' checked' : ''} aria-label="Mostrar ${esc(s.nombre)}"></td><td><button type="button" class="enlace" data-editar aria-label="Editar más datos de ${esc(s.nombre)}">Más datos</button></td></tr>`).join('') || '<tr><td colspan="5">No hay sabores con ese filtro.</td></tr>';
}
function ficha(s) {
  const n = (() => { try { return JSON.parse(s.nutricion) || {}; } catch { return {}; } })(), ms = (s.motivos || '').split(',');
  const sel = (k, v, vacio) => `<select name="${k}">${vacio ? '<option value="">Ninguno</option>' : ''}${D.motivos.filter((m) => !['hielo', 'raspadilla'].includes(m)).map((m) => `<option${m === v ? ' selected' : ''}>${m}</option>`).join('')}</select>`;
  $('[data-cuerpo]', dlg).innerHTML = `<form class="ficha-ed" data-f="sabor" data-c="${esc(s.codigo || '')}"><button type="button" class="enlace" data-volver>Volver al inventario</button><h3>${s.codigo ? esc(s.nombre) : 'Nuevo sabor'}</h3><div class="campos">
<label class="campo"><span>Nombre</span><input name="nombre" required maxlength="60" value="${esc(s.nombre)}"></label><label class="campo"><span>Tipo</span><select name="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}"${k === s.tipo ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
<label class="campo"><span>Precio por bandeja (S/)</span><input name="precio" type="number" min="1" max="5000" required value="${esc(s.precio)}"></label><label class="campo"><span>Stock (bandejas)</span><input name="stock" type="number" min="0" max="9999" required value="${s.stock ?? 0}"></label>
<label class="campo campo--todo"><span>Descripción corta</span><input name="descripcion" maxlength="160" value="${esc(s.descripcion)}"></label>
<label class="campo campo--todo"><span>Ingredientes</span><input name="ingredientes" maxlength="400" value="${esc(s.ingredientes)}"></label>
<label class="campo"><span>Color del helado</span><input name="color" type="color" value="${esc(s.color || '#F6EAD3')}"></label><div class="campo campo--doc2"><label><span>Dibujo 1</span>${sel('m1', ms[0] || 'vainilla')}</label><label><span>Dibujo 2</span>${sel('m2', ms[1], true)}</label></div>
<label class="marca-ok"><input type="checkbox" name="peruano"${s.peruano ? ' checked' : ''}><span>Sabor peruano</span></label><label class="marca-ok"><input type="checkbox" name="visible"${s.visible ?? 1 ? ' checked' : ''}><span>Mostrar en la web</span></label></div>
<h4>Valor nutricional</h4><p class="fino">Escribe cada dato con su unidad, por ejemplo "180 kcal". Lo que dejes vacío no se muestra.</p><div class="campos campos--4">${NUTRI.map(([k, t]) => `<label class="campo"><span>${t}</span><input name="n_${k}" maxlength="30" value="${esc(n[k])}"></label>`).join('')}</div>
<p class="error" role="alert" hidden></p><button class="btn">Guardar sabor</button></form>`;
  dlg.scrollTop = 0;
}
let tE; const estado = (t, mal) => { const e = $('[data-estado]', dlg); if (!e) return; e.textContent = t; e.className = 'panel__aviso ver' + (mal ? ' mal' : ''); clearTimeout(tE); tE = setTimeout(() => e.classList.remove('ver'), 3200); };
const fuera = (e) => { if (e.estado === 401) { entrada('Tu sesión terminó. Ingresa otra vez.'); return true; } return false; };

async function alCambiar(e) {
  const i = e.target;
  if (i.matches('[data-sin]')) { soloSin = i.checked; filas(); return; }
  const tr = i.closest('tr[data-c]'); if (!tr) return;
  const s = D.sabores.find((x) => x.codigo === tr.dataset.c), k = i.dataset.k, v = i.type === 'checkbox' ? (i.checked ? 1 : 0) : i.type === 'number' ? Number(i.value) : i.value.trim();
  if (v === s[k]) return;
  try { if (i.type === 'number' && i.value === '') throw new Error('Escribe un número.'); await pedir('/api/admin/sabores/' + s.codigo, 'PATCH', { [k]: v }); s[k] = v; estado(`${s.nombre}: guardado.`); } catch (er) { if (fuera(er)) return; if (i.type === 'checkbox') i.checked = !!s[k]; else i.value = s[k]; estado(er.message, true); }
}
async function alClic(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.vista) { vista = b.dataset.vista; try { await cargar(); } catch (er) { if (!fuera(er)) estado(er.message, true); } }
  else if ('editar' in b.dataset) ficha(D.sabores.find((x) => x.codigo === b.closest('tr').dataset.c));
  else if ('nuevo' in b.dataset) ficha({ tipo: 'crema', precio: 70 });
  else if ('volver' in b.dataset) pintar();
  else if ('salir' in b.dataset) { try { await pedir('/api/admin/salir', 'POST', {}); entrada(); } catch (er) { if (!fuera(er)) estado(er.message, true); } }
}
async function alEnviar(e) {
  const f = e.target; if (!f.dataset.f) return; e.preventDefault();
  const v = Object.fromEntries(new FormData(f)), btn = $('button.btn', f), er = $('.error', f); btn.disabled = true; if (er) er.hidden = true;
  try {
    if (f.dataset.f === 'entrar') {
      const u = v.usuario.trim().toLowerCase(), p = await pedir('/api/admin/entrar?u=' + encodeURIComponent(u));
      await pedir('/api/admin/entrar', 'POST', { usuario: u, derivada: await derivar(v.clave, p.sal, p.iteraciones) }); vista = 'sabores'; await cargar();
    } else if (f.dataset.f === 'clave') {
      const p = await pedir('/api/admin/entrar?u=' + encodeURIComponent(D.usuario)), sal = hex(crypto.getRandomValues(new Uint8Array(16))), it = 600000;
      await pedir('/api/admin/clave', 'POST', { actual: await derivar(v.actual, p.sal, p.iteraciones), sal, iteraciones: it, nueva: await derivar(v.nueva, sal, it) }); f.reset(); estado('Contraseña cambiada.');
    } else if (f.dataset.f === 'ajustes') { await pedir('/api/admin/ajustes', 'POST', v); Object.assign(D.ajustes, v); estado('Ajustes guardados.'); }
    else if (f.dataset.f === 'respuesta') { await pedir('/api/admin/reclamos/' + f.dataset.n, 'PATCH', v); await cargar(); estado('Respuesta registrada.'); }
    else if (f.dataset.f === 'sabor') {
      const c = { nombre: v.nombre, tipo: v.tipo, precio: Number(v.precio), stock: Number(v.stock), descripcion: v.descripcion, ingredientes: v.ingredientes, color: v.color, motivos: [v.m1, v.m2].filter((x, i, a) => x && a.indexOf(x) === i).join(','), peruano: f.peruano.checked, visible: f.visible.checked, nutricion: Object.fromEntries(NUTRI.map(([k]) => [k, v['n_' + k]])) };
      await pedir('/api/admin/sabores' + (f.dataset.c ? '/' + f.dataset.c : ''), f.dataset.c ? 'PATCH' : 'POST', c); await cargar(); estado(`${v.nombre}: guardado.`);
    }
  } catch (x) { if (f.dataset.f === 'entrar' || !fuera(x)) { if (er) { er.textContent = x.message; er.hidden = false; } else estado(x.message, true); } }
  if (btn.isConnected) btn.disabled = false;
}
