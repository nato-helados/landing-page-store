/* Nato Helados: vitrina y pedido por WhatsApp (vanilla JS, sin dependencias). */
(() => {
  'use strict';

  const WHATSAPP = '51967163777';
  const STORAGE_KEY = 'nato-pedido-v1';
  const CONSENT_KEY = 'nato-cookies-v1';
  const catalogo = Array.isArray(window.CATALOGO) ? window.CATALOGO : [];
  const porId = new Map(catalogo.map(p => [p.id, p]));

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const soles = n => 'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const normal = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const bandejas = n => n === 1 ? '1 bandeja' : n + ' bandejas';
  const BASES = { crema: 'De crema', agua: 'Al agua', vegetal: 'Leche vegetal' };

  /* ---------- Bandeja dibujada (vista desde arriba) ---------- */

  function rng(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h += 0x6D2B79F5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const TOPPINGS = {
    chips:    { n: 26, colors: ['#3B2416', '#2A190F'], shape: 'chunk', size: [2.2, 4] },
    nuts:     { n: 18, colors: ['#C89B5E', '#A97B43', '#E2C28F'], shape: 'nut', size: [2.6, 4.2] },
    fruit:    { n: 16, colors: ['#C8243F', '#A3172F', '#E0516A'], shape: 'blob', size: [2.6, 4.6] },
    berry:    { n: 20, colors: ['#3B2252', '#5A2A6E', '#7A2048'], shape: 'dot', size: [1.8, 3.2] },
    seeds:    { n: 34, colors: ['#1E140D', '#3A2A1C'], shape: 'seed', size: [1, 1.7] },
    flakes:   { n: 26, colors: ['#FFFFFF', '#FBF6EA'], shape: 'flake', size: [2, 4] },
    raisins:  { n: 16, colors: ['#4A2216', '#5E2D1C'], shape: 'nut', size: [2.4, 3.6] },
    candy:    { n: 22, colors: ['#D7263D', '#2E9E4A', '#F29E1F', '#8A4B2A'], shape: 'chunk', size: [2.2, 3.6] },
    marsh:    { n: 22, colors: ['#F7B7D2', '#F9E79F', '#BDE7C9', '#FFFFFF'], shape: 'chunk', size: [3, 4.6] },
    cinnamon: { n: 60, colors: ['#9A6534', '#7D4E26'], shape: 'dot', size: [.6, 1.1] },
    caramel:  { n: 0, colors: ['#B5702A'], shape: 'swirl' },
  };

  function tubSVG(p) {
    const r = rng(p.id);
    const W = 160, H = 100;
    const c = p.colores && p.colores.length ? p.colores : ['#F6E7C1'];
    let s = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><rect width="${W}" height="${H}" fill="${c[0]}"/>`;

    // Varios sabores en la misma bandeja: franjas con borde ondulado
    for (let i = 1; i < c.length; i++) {
      const x0 = (W / c.length) * i + (r() * 8 - 4);
      let d = `M${x0} -2`;
      for (let y = 0; y <= H + 10; y += 10) d += ` Q${x0 + (y / 10 % 2 ? 6 : -6)} ${y - 5} ${x0 + (r() * 4 - 2)} ${y}`;
      d += ` L${W + 2} ${H + 2} L${W + 2} -2 Z`;
      s += `<path d="${d}" fill="${c[i]}"/>`;
    }

    // Surcos del helado servido con la máquina
    const rows = 5;
    for (let i = 0; i < rows; i++) {
      const y = 10 + i * (H - 14) / (rows - 1);
      const amp = 4 + r() * 3, per = 22 + r() * 10, ph = r() * per;
      let d = `M-6 ${y}`;
      for (let x = -6; x <= W + 6; x += per / 2) {
        const k = Math.round((x + ph) / (per / 2)) % 2 ? amp : -amp;
        d += ` Q${x + per / 4} ${y + k} ${x + per / 2} ${y}`;
      }
      s += `<path d="${d}" fill="none" stroke="rgba(40,20,0,.12)" stroke-width="9" transform="translate(0 3)" stroke-linecap="round"/>`;
      s += `<path d="${d}" fill="none" stroke="rgba(255,255,255,.38)" stroke-width="4" stroke-linecap="round"/>`;
    }

    // Toppings
    const t = TOPPINGS[p.topping];
    if (t && t.shape === 'swirl') {
      for (let i = 0; i < 3; i++) {
        const y = 18 + i * 30 + r() * 8;
        s += `<path d="M${-5 + r() * 20} ${y} C ${40 + r() * 20} ${y - 18}, ${80 + r() * 20} ${y + 18}, ${165} ${y - 4}" fill="none" stroke="${t.colors[0]}" stroke-opacity=".75" stroke-width="${3 + r() * 2}" stroke-linecap="round"/>`;
      }
    } else if (t) {
      for (let i = 0; i < t.n; i++) {
        const x = 4 + r() * (W - 8), y = 4 + r() * (H - 8);
        const z = t.size[0] + r() * (t.size[1] - t.size[0]);
        const col = t.colors[Math.floor(r() * t.colors.length)];
        const rot = Math.round(r() * 180);
        if (t.shape === 'dot') s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${z.toFixed(1)}" fill="${col}"/>`;
        else if (t.shape === 'seed') s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(z * 1.6).toFixed(1)}" ry="${z.toFixed(1)}" fill="${col}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        else if (t.shape === 'flake') s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(z * 2).toFixed(1)}" height="${(z / 2.4).toFixed(1)}" rx="1" fill="${col}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        else if (t.shape === 'nut') s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(z * 1.3).toFixed(1)}" ry="${z.toFixed(1)}" fill="${col}" stroke="rgba(0,0,0,.12)" stroke-width=".6" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        else if (t.shape === 'blob') s += `<path d="M${x} ${y - z} q ${z} ${z * .2} ${z * .9} ${z} q ${-z * .3} ${z} ${-z} ${z * .7} q ${-z * .9} ${-z * .4} ${-z * .6} ${-z * 1.2} Z" fill="${col}"/>`;
        else s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${z.toFixed(1)}" height="${(z * .8).toFixed(1)}" rx="${(z / 4).toFixed(1)}" fill="${col}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
    }

    // Brillo de la vitrina
    s += `<rect width="${W}" height="${H}" fill="url(#nato-sheen)"/></svg>`;
    return s;
  }

  // Degradado compartido por todas las bandejas
  document.body.insertAdjacentHTML('afterbegin',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="nato-sheen" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#000" stop-opacity=".06"/></linearGradient></defs></svg>');

  const CHERRY = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path d="M58 62c6-22 22-40 50-48" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M20 60c4-12 22-16 36-10 14 6 18 20 12 34-6 14-22 20-36 14C18 92 15 74 20 60Z" fill="currentColor"/></svg>';

  /* ---------- Pedido ---------- */

  // Consentimiento: 'aceptado' guarda el pedido en el navegador; 'rechazado' o sin respuesta, solo en esta visita.
  let consentimiento = null;
  try { consentimiento = localStorage.getItem(CONSENT_KEY); } catch (_) {}

  const pedido = new Map();
  if (consentimiento === 'aceptado') {
    try {
      const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      for (const [id, n] of guardado) if (porId.has(id) && n > 0) pedido.set(id, Math.min(99, n | 0));
    } catch (_) { /* sin almacenamiento: el pedido vive solo en esta visita */ }
  }

  function guardar() {
    if (consentimiento !== 'aceptado') return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...pedido])); } catch (_) {}
  }

  function setCantidad(id, n) {
    n = Math.max(0, Math.min(99, n));
    if (n === 0) pedido.delete(id); else pedido.set(id, n);
    guardar();
    pintarAcciones(id);
    pintarCarrito();
  }

  /* ---------- Vitrina ---------- */

  const grid = $('[data-grid]');
  const tarjetas = new Map();

  function tarjeta(p) {
    const li = document.createElement('li');
    li.className = 'card';
    li.dataset.id = p.id;
    const tags = [`<span class="tag">${BASES[p.base]}</span>`];
    if (p.popular) tags.unshift('<span class="tag tag--pop">Más pedido</span>');
    if (p.premium) tags.push('<span class="tag">Premium</span>');
    if (!p.disponible) tags.push('<span class="tag tag--encargo">Por encargo</span>');
    const nombreCompleto = p.base === 'vegetal' ? `${p.nombre} con leche vegetal` : p.nombre;
    li.innerHTML = `
      <div class="tub">${tubSVG(p)}<span class="tub__pick">${CHERRY}</span></div>
      <div class="card__top">
        <h3 class="card__name">${nombreCompleto}</h3>
        <p class="card__price">${soles(p.precio)} <small>bandeja</small></p>
      </div>
      ${p.nota ? `<p class="card__note">${p.nota}</p>` : ''}
      <div class="tags">${tags.join('')}</div>
      <div class="card__actions" data-actions></div>`;
    return li;
  }

  function pintarAcciones(id, enfocar) {
    const li = tarjetas.get(id);
    if (!li) return;
    const box = $('[data-actions]', li);
    const n = pedido.get(id) || 0;
    const p = porId.get(id);
    const nombre = p.base === 'vegetal' ? `${p.nombre} con leche vegetal` : p.nombre;
    const yaEsStepper = !!$('.stepper', box);
    if (n === 0) {
      box.innerHTML = `<button type="button" class="btn btn--line" data-add="${id}">Agregar <span class="visually-hidden">${nombre}</span></button>`;
      if (enfocar || yaEsStepper && box.contains(document.activeElement)) $('button', box).focus();
    } else if (yaEsStepper) {
      $('output', box).textContent = bandejas(n);
    } else {
      const teniaFoco = box.contains(document.activeElement);
      box.innerHTML = `<div class="stepper" role="group" aria-label="Bandejas de ${nombre}">
        <button type="button" data-step="-1" data-id="${id}" aria-label="Quitar una bandeja de ${nombre}">−</button>
        <output aria-live="polite">${bandejas(n)}</output>
        <button type="button" data-step="1" data-id="${id}" aria-label="Agregar una bandeja de ${nombre}">+</button></div>`;
      if (teniaFoco) $('[data-step="1"]', box).focus();
    }
  }

  catalogo.forEach(p => {
    const li = tarjeta(p);
    tarjetas.set(p.id, li);
    grid.appendChild(li);
    pintarAcciones(p.id);
  });

  // Datos del hero
  if (catalogo.length) {
    $$('[data-count-sabores]').forEach(el => (el.textContent = catalogo.length));
    $$('[data-precio-min]').forEach(el => (el.textContent = Math.min(...catalogo.map(p => p.precio))));
  }

  const estado = { filtro: 'popular', q: '', orden: 'nombre' };
  const ORDENES = {
    nombre: (a, b) => normal(a.nombre).localeCompare(normal(b.nombre), 'es') || a.base.localeCompare(b.base),
    popular: (a, b) => a.rank - b.rank,
    'precio-asc': (a, b) => a.precio - b.precio || ORDENES.nombre(a, b),
    'precio-desc': (a, b) => b.precio - a.precio || ORDENES.nombre(a, b),
  };

  function pasaFiltro(p) {
    const f = estado.filtro;
    if (f === 'crema' || f === 'agua' || f === 'vegetal') { if (p.base !== f) return false; }
    else if (f === 'peruano' && !p.peruano) return false;
    else if (f === 'popular' && !p.popular) return false;
    if (estado.q) {
      const texto = normal(`${p.nombre} ${BASES[p.base]} ${p.base === 'vegetal' ? 'vegano' : ''}`);
      return estado.q.split(/\s+/).every(w => texto.includes(w));
    }
    return true;
  }

  function aplicar() {
    const lista = [...catalogo].sort(ORDENES[estado.orden]);
    let visibles = 0;
    for (const p of lista) {
      const li = tarjetas.get(p.id);
      const ok = pasaFiltro(p);
      li.hidden = !ok;
      if (ok) visibles++;
      grid.appendChild(li);
    }
    $('[data-result-count]').textContent = visibles === catalogo.length
      ? `${visibles} sabores`
      : `${visibles} de ${catalogo.length} sabores`;
    $('[data-empty]').hidden = visibles > 0;
  }

  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    estado.filtro = btn.dataset.filter;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    aplicar();
  }));
  const buscador = $('[data-search]');
  buscador.addEventListener('input', () => { estado.q = normal(buscador.value.trim()); aplicar(); });
  const orden = $('[data-sort]');
  orden.addEventListener('change', () => { estado.orden = orden.value; aplicar(); });
  $('[data-clear]').addEventListener('click', () => {
    estado.filtro = 'todos'; estado.q = ''; buscador.value = '';
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === 'todos')));
    aplicar(); buscador.focus();
  });
  aplicar();

  /* ---------- Agregar y cambiar cantidades ---------- */

  const toast = $('[data-toast]');
  let toastTimer;
  function avisar(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2400);
  }

  const cartBtn = $('[data-open-cart]');
  function rebote() {
    cartBtn.classList.remove('is-bumped');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('is-bumped');
  }

  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = porId.get(add.dataset.add);
      if (!p) return;
      const enGrid = !!add.closest('[data-actions]');
      if (enGrid) {
        // el foco pasa al botón + del nuevo contador
        add.blur();
        pedido.set(p.id, (pedido.get(p.id) || 0) + 1);
        guardar();
        const box = add.closest('[data-actions]');
        pintarAcciones(p.id);
        $('[data-step="1"]', box)?.focus();
        pintarCarrito();
      } else {
        setCantidad(p.id, (pedido.get(p.id) || 0) + 1);
      }
      rebote();
      avisar(`Agregaste ${p.nombre} a tu pedido`);
      return;
    }
    const step = e.target.closest('[data-step]');
    if (step) {
      const id = step.dataset.id;
      const n = (pedido.get(id) || 0) + Number(step.dataset.step);
      setCantidad(id, n);
      if (n <= 0 && step.closest('[data-actions]')) $('[data-actions] button', tarjetas.get(id))?.focus();
      return;
    }
    const quitar = e.target.closest('[data-remove]');
    if (quitar) {
      const p = porId.get(quitar.dataset.remove);
      setCantidad(p.id, 0);
      avisar(`Quitaste ${p.nombre} de tu pedido`);
      ($('[data-lines] button') || $('[data-goto-vitrina]'))?.focus();
    }
  });

  /* ---------- Carrito ---------- */

  const lineas = $('[data-lines]');
  function pintarCarrito() {
    let total = 0, unidades = 0;
    const filas = [];
    for (const [id, n] of pedido) {
      const p = porId.get(id);
      const nombre = p.base === 'vegetal' ? `${p.nombre} con leche vegetal` : p.nombre;
      total += p.precio * n; unidades += n;
      filas.push(`<li class="line">
        <span class="line__swatch">${tubSVG(p)}</span>
        <div><p class="line__name">${nombre}</p><p class="line__unit">${soles(p.precio)} por bandeja</p></div>
        <p class="line__sum">${soles(p.precio * n)}</p>
        <div class="stepper" role="group" aria-label="Bandejas de ${nombre}">
          <button type="button" data-step="-1" data-id="${id}" aria-label="Quitar una bandeja de ${nombre}">−</button>
          <output>${bandejas(n)}</output>
          <button type="button" data-step="1" data-id="${id}" aria-label="Agregar una bandeja de ${nombre}">+</button>
        </div>
        <button type="button" class="line__remove" data-remove="${id}">Quitar</button>
      </li>`);
    }
    // conservar el foco si estaba en un botón del carrito
    const activo = document.activeElement;
    const clave = activo && lineas.contains(activo) ? [activo.dataset.id, activo.dataset.step] : null;
    lineas.innerHTML = filas.join('');
    if (clave && clave[0]) {
      const btn = $(`[data-id="${clave[0]}"][data-step="${clave[1]}"]`, lineas);
      if (btn) btn.focus();
    }
    const vacio = pedido.size === 0;
    $('[data-cart-empty]').hidden = !vacio;
    $('[data-order-form]').hidden = vacio;
    $('[data-cart-foot]').hidden = vacio;
    $('[data-total]').textContent = soles(total);
    $('[data-cart-count]').textContent = unidades;
    cartBtn.setAttribute('aria-label', `Mi pedido, ${bandejas(unidades)}`);
  }
  pintarCarrito();

  const drawer = $('#carrito');
  const scrim = $('[data-scrim]');
  const fondo = [$('main'), $('.topbar'), $('.footer')];
  let abridor = null;

  function abrir() {
    abridor = document.activeElement;
    scrim.hidden = false;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    cartBtn.setAttribute('aria-expanded', 'true');
    fondo.forEach(el => el && (el.inert = true));
    document.body.classList.add('is-locked');
    drawer.focus();
  }
  function cerrar() {
    scrim.hidden = true;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    cartBtn.setAttribute('aria-expanded', 'false');
    fondo.forEach(el => el && (el.inert = false));
    document.body.classList.remove('is-locked');
    if (abridor && document.contains(abridor)) abridor.focus();
  }
  cartBtn.addEventListener('click', abrir);
  $('[data-close-cart]').addEventListener('click', cerrar);
  scrim.addEventListener('click', cerrar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) cerrar(); });
  $('[data-goto-vitrina]').addEventListener('click', () => {
    cerrar();
    $('#vitrina').scrollIntoView();
    buscador.focus({ preventScroll: true });
  });

  /* ---------- Enviar por WhatsApp ---------- */

  const wa = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  $$('[data-wa]').forEach(a => (a.href = wa(a.dataset.wa)));
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Aviso de cookies ---------- */

  const aviso = $('[data-cookies]');
  function mostrarAviso(enfocar) {
    aviso.hidden = false;
    if (enfocar) $('[data-cookies-accept]', aviso).focus();
  }
  function cerrarAviso(valor) {
    consentimiento = valor;
    try { localStorage.setItem(CONSENT_KEY, valor); } catch (_) {}
    if (valor === 'aceptado') {
      guardar();
      avisar('Listo. Guardaremos tu pedido en este navegador.');
    } else {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      avisar('Listo. Tu pedido no se guardará al cerrar la página.');
    }
    const teniaFoco = aviso.contains(document.activeElement);
    aviso.hidden = true;
    if (teniaFoco) cartBtn.focus();
  }
  $('[data-cookies-accept]').addEventListener('click', () => cerrarAviso('aceptado'));
  $('[data-cookies-reject]').addEventListener('click', () => cerrarAviso('rechazado'));
  $$('[data-cookie-settings]').forEach(b => b.addEventListener('click', () => mostrarAviso(true)));
  if (!consentimiento) mostrarAviso(false);

  $('[data-send]').addEventListener('click', () => {
    const form = $('[data-order-form]');
    const datos = new FormData(form);
    const tipo = datos.get('tipo') || 'para mi casa';
    const nombre = (datos.get('nombre') || '').toString().trim();
    const distrito = (datos.get('distrito') || '').toString().trim();
    let total = 0;
    const filas = [...pedido].map(([id, n]) => {
      const p = porId.get(id);
      const nom = p.base === 'vegetal' ? `${p.nombre} con leche vegetal` : p.nombre;
      total += p.precio * n;
      return `• ${bandejas(n)} de ${nom} (${soles(p.precio)} c/u) = ${soles(p.precio * n)}`;
    });
    const texto = [
      `Hola Nato Helados, quiero hacer un pedido ${tipo}:`,
      '',
      ...filas,
      '',
      `Total: ${soles(total)}`,
      nombre ? `Nombre: ${nombre}` : null,
      distrito ? `Distrito de entrega: ${distrito}` : null,
    ].filter(l => l !== null).join('\n');
    window.open(wa(texto), '_blank', 'noopener');
  });
})();
