// Web de Nato Helados: menú, carrusel, vitrina, pedido por WhatsApp, galería y Libro de Reclamaciones.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const soles = (n) => 'S/ ' + (Number.isInteger(n) ? n : n.toFixed(2));
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const guardado = { leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }, quitar(k) { try { localStorage.removeItem(k); } catch { /* sin almacenamiento */ } } };
  let tAviso;
  const avisar = (t) => { const a = $('[data-aviso]'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 2600); };

  // Menú
  const menu = $('#menu'), mBtn = $('.menu-btn');
  const cerrarSubs = (menos) => $$('.con-sub > button').forEach((b) => b !== menos && b.setAttribute('aria-expanded', 'false'));
  const ponerMenu = (si) => { menu.classList.toggle('abierto', si); mBtn.setAttribute('aria-expanded', si); document.body.style.overflow = si ? 'hidden' : ''; };
  mBtn.addEventListener('click', () => ponerMenu(!menu.classList.contains('abierto')));
  menu.addEventListener('click', (e) => { const b = e.target.closest('.con-sub > button'); if (b) { const si = b.getAttribute('aria-expanded') !== 'true'; cerrarSubs(b); b.setAttribute('aria-expanded', si); } else if (e.target.closest('a')) ponerMenu(false); });
  if (matchMedia('(hover: hover) and (min-width: 1141px)').matches) $$('.con-sub').forEach((li) => { li.addEventListener('pointerenter', () => { cerrarSubs(); $('button', li).setAttribute('aria-expanded', 'true'); }); li.addEventListener('pointerleave', () => cerrarSubs()); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.con-sub')) cerrarSubs(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarSubs(); ponerMenu(false); } });

  // Ventanas
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-cerrar]'); if (c) c.closest('dialog').close(); else if (e.target.matches?.('dialog')) e.target.close(); });

  // Portada
  $$('[data-carrusel]').forEach((c) => {
    const riel = $('[data-riel]', c), lam = [...riel.children], pts = $$('[data-lam]', c), bP = $('[data-pausa]', c);
    let i = 0, corre = !calma, encima = false;
    const ir = (n) => { i = (n + lam.length) % lam.length; riel.scrollTo({ left: i * riel.clientWidth, behavior: calma ? 'auto' : 'smooth' }); };
    const marcar = () => { i = Math.round(riel.scrollLeft / riel.clientWidth); pts.forEach((p, k) => (k === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'))); lam.forEach((l, k) => { l.inert = k !== i; }); c.classList.toggle('sobre-verde', lam[i].classList.contains('lam--verde')); };
    const pintar = () => { bP.setAttribute('aria-label', corre ? 'Pausar' : 'Reproducir'); $('path', bP).setAttribute('d', corre ? 'M9 6v12M15 6v12' : 'm9 6 9 6-9 6V6Z'); };
    let t; riel.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(marcar, 90); }, { passive: true });
    c.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ir) ir(i + Number(b.dataset.ir)); else if (b.dataset.lam) ir(Number(b.dataset.lam)); else if (b === bP) { corre = !corre; pintar(); } });
    c.addEventListener('pointerenter', () => { encima = true; }); c.addEventListener('pointerleave', () => { encima = false; });
    setInterval(() => { if (corre && !encima && !document.hidden && !c.contains(document.activeElement) && riel.getBoundingClientRect().bottom > 0) ir(i + 1); }, 6500);
    addEventListener('resize', () => riel.scrollTo({ left: i * riel.clientWidth, behavior: 'instant' }));
    marcar(); pintar();
  });

  // Tira de recién hechos
  $$('[data-tira]').forEach((s) => { const l = $('[data-tira-lista]', s); s.addEventListener('click', (e) => { const b = e.target.closest('[data-mover]'); if (b) l.scrollBy({ left: Number(b.dataset.mover) * l.clientWidth * 0.7, behavior: calma ? 'auto' : 'smooth' }); }); });

  // Vitrina: los puestos de cada filtro ya vienen en el HTML
  $$('[data-vitrina]').forEach((v) => {
    const lista = $('[data-sabores]', v), mas = $('[data-mas]', v), q = $('[data-buscar]', v);
    const items = [...lista.children].map((el) => ({ el, p: JSON.parse(el.dataset.puestos), n: el.dataset.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '') }));
    let filtro = $('[aria-pressed=true]', v).dataset.filtro, todo = false;
    const pintar = () => {
      const cols = getComputedStyle(lista).gridTemplateColumns.split(' ').length, tope = cols * (cols < 3 ? 4 : 3);
      const t = q.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const va = items.filter((x) => (t ? x.n.includes(t) : x.p[filtro] !== undefined)).sort((a, b) => (t ? a.p.todos - b.p.todos : a.p[filtro] - b.p[filtro]));
      items.forEach((x) => { x.el.hidden = true; });
      va.forEach((x, k) => { x.el.hidden = !todo && !t && k >= tope; lista.append(x.el); });
      const cabe = todo || va.length <= tope; mas.hidden = !!t || (cabe && filtro !== 'pedidos'); mas.textContent = cabe ? 'Ver todos los sabores' : `Ver ${va.length - tope} más`; mas.dataset.va = cabe ? 'todos' : '';
      $('[data-sin-res]', v).hidden = va.length > 0; $('[data-nota-vegetal]', v).hidden = filtro !== 'vegetal' || !!t;
      $$('[data-filtro]', v).forEach((b) => b.setAttribute('aria-pressed', !t && b.dataset.filtro === filtro));
    };
    v.addEventListener('click', (e) => { const b = e.target.closest('[data-filtro]'); if (b) { filtro = b.dataset.filtro; todo = false; q.value = ''; pintar(); } else if (e.target === mas) { if (mas.dataset.va) filtro = 'todos'; todo = true; pintar(); } });
    q.addEventListener('input', pintar); pintar();
    document.addEventListener('click', (e) => { const a = e.target.closest('[data-ver-filtro]'); if (a) $(`[data-filtro="${a.dataset.verFiltro}"]`, v).click(); });
  });

  // Catálogo en el navegador (nombre y precio), para el pedido y las presentaciones
  let cat; const catalogo = () => (cat ||= fetch('/api/catalogo').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { cat = null; throw e; }));

  // Pedido
  // Mismas claves y formato que la primera versión, para no perder pedidos ya guardados.
  const K = 'nato-pedido-v1', KG = 'nato-cookies-v1';
  const respuesta = () => { try { return localStorage.getItem(KG); } catch { return null; } };
  const responder = (v) => { try { localStorage.setItem(KG, v); } catch { /* sin almacenamiento */ } };
  let pedido = {}; try { pedido = Object.fromEntries((guardado.leer(K) || []).filter(([k, n]) => /^[A-Z0-9]{2,6}$/.test(k) && n > 0)); } catch { /* dato viejo o dañado */ }
  const cliente = { tipo: 'para mi casa', nombre: '', distrito: '' };
  const cuenta = () => Object.values(pedido).reduce((a, b) => a + b, 0);
  const salvar = () => { if (respuesta() === 'aceptado') guardado.poner(K, Object.entries(pedido)); const b = $('[data-cuenta]'); b.textContent = cuenta(); b.hidden = !cuenta(); };
  const cj = $('#pedido');
  async function pintarPedido() {
    const c = $('[data-pedido]');
    if (!cuenta()) { c.innerHTML = '<div class="vacio"><p>Todavía no agregas sabores.</p><a class="btn" href="/helados-artesanales/">Elegir sabores</a></div>'; return; }
    let d; try { d = await catalogo(); } catch { c.innerHTML = '<div class="vacio"><p>No pudimos cargar los precios. Revisa tu conexión y vuelve a abrir el pedido.</p></div>'; return; }
    const lin = Object.entries(pedido).map(([k, n]) => [d.sabores[k], n, k]).filter(([s, , k]) => s || (delete pedido[k], false));
    const total = lin.reduce((a, [s, n]) => a + s.precio * n, 0);
    c.innerHTML = lin.map(([s, n, k]) => `<div class="linea"><span class="circulo"><img src="${esc(s.img)}" alt="" width="60" height="60"></span><div>${esc(s.nombre)}<small>Bandeja de ${d.litros} L, ${soles(s.precio)}</small></div><div class="cant"><button type="button" data-menos="${esc(k)}" aria-label="Quitar una de ${esc(s.nombre)}">−</button><output>${n}</output><button type="button" data-mas1="${esc(k)}" aria-label="Sumar una de ${esc(s.nombre)}">+</button></div></div>`).join('')
      + `<p class="total"><span>Total</span><strong>${soles(total)}</strong></p><p class="fino">Si compras por mayor, te confirmamos el precio con descuento.</p><fieldset class="tipo"><legend>¿Para qué es el pedido?</legend>${[['para mi casa', 'Para casa'], ['para mi negocio', 'Para mi negocio'], ['para un evento', 'Para un evento']].map(([v, t]) => `<label><input type="radio" name="tipo" value="${v}"${cliente.tipo === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><label class="campo"><span>Tu nombre</span><input name="nombre" autocomplete="name" maxlength="60" value="${esc(cliente.nombre)}"></label><label class="campo"><span>Distrito o ciudad de entrega</span><input name="distrito" autocomplete="address-level2" maxlength="60" value="${esc(cliente.distrito)}"></label><button type="button" class="btn" data-enviar>Enviar pedido por WhatsApp</button><p class="fino">Te confirmamos disponibilidad, entrega y forma de pago.</p>`;
    c.oninput = (e) => { if (e.target.name in cliente) cliente[e.target.name] = e.target.value; };
    c.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.menos) { const k = b.dataset.menos; if (--pedido[k] <= 0) delete pedido[k]; salvar(); pintarPedido(); }
      else if (b.dataset.mas1) { pedido[b.dataset.mas1]++; salvar(); pintarPedido(); }
      else if ('enviar' in b.dataset) { const t = [`Hola Nato Helados, quiero hacer un pedido ${cliente.tipo}:`, '', ...lin.map(([s, n]) => `• ${n} ${n === 1 ? 'bandeja' : 'bandejas'} de ${s.nombre} (${soles(s.precio)} c/u) = ${soles(s.precio * n)}`), '', `Total: ${soles(total)}`, cliente.nombre.trim() && `Nombre: ${cliente.nombre.trim()}`, cliente.distrito.trim() && `Distrito de entrega: ${cliente.distrito.trim()}`]; open(`https://wa.me/${d.whatsapp}?text=${encodeURIComponent(t.filter((x, i) => x || i === 1 || i === lin.length + 2).join('\n'))}`, '_blank', 'noopener'); }
    };
  }
  const abrirPedido = () => { pintarPedido(); if (!cj.open) cj.showModal(); };
  const agregar = (k, n = 1) => { pedido[k] = (pedido[k] || 0) + n; salvar(); };
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-agregar]');
    if (a) { agregar(a.dataset.agregar); a.closest('dialog')?.close(); if ('abre' in a.dataset) abrirPedido(); else avisar(`Agregado. Llevas ${cuenta()} ${cuenta() === 1 ? 'bandeja' : 'bandejas'}.`); return; }
    if (e.target.closest('[data-abrir=pedido]')) { abrirPedido(); return; }
    const p = e.target.closest('[data-presentacion]');
    if (p) {
      try { const d = await catalogo(), s = d.sabores[p.dataset.presentacion], m = Math.round(s.precio * (100 - d.descuento)) / 100;
        $('[data-presentaciones]').innerHTML = `<h2 id="pres-t">${esc(s.nombre)}</h2><table class="tabla"><thead><tr><th scope="col">Presentación</th><th scope="col">Unidad</th><th scope="col">Por mayor</th></tr></thead><tbody><tr><th scope="row">Bandeja de ${d.litros} litros</th><td>${soles(s.precio)}</td><td><span class="precio"><s>${soles(s.precio)}</s> <strong>${soles(m)}</strong></span></td></tr></tbody></table><p class="fino">El precio por mayor depende de la cantidad.</p><div class="fila"><button type="button" class="btn" data-agregar="${esc(p.dataset.presentacion)}">Agregar</button><a class="btn btn--linea" href="/helados-artesanales/${esc(s.slug)}/">Ver detalles</a></div>`;
        $('#presentaciones').showModal();
      } catch { avisar('No pudimos cargar las presentaciones. Vuelve a intentar.'); }
    }
  });
  salvar();

  // Aviso de guardado
  const g = $('[data-galletas]');
  if (!respuesta()) g.hidden = false;
  $('[data-galletas-si]').addEventListener('click', () => { responder('aceptado'); g.hidden = true; salvar(); });
  $('[data-galletas-no]').addEventListener('click', () => { responder('rechazado'); guardado.quitar(K); g.hidden = true; });

  $('[data-galletas-abrir]').addEventListener('click', () => { g.hidden = false; $('[data-galletas-si]').focus(); });

  // Galería
  const visor = $('#visor'); let fotos = [], fi = 0;
  const verFoto = (n) => { fi = (n + fotos.length) % fotos.length; const im = $('[data-visor-img]'); im.src = fotos[fi][0]; im.alt = fotos[fi][1]; $('[data-visor-txt]').textContent = fotos.length > 1 ? `${fotos[fi][1]} (${fi + 1} de ${fotos.length})` : fotos[fi][1]; };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-galeria]'); if (b) { fotos = JSON.parse(b.dataset.galeria); verFoto(0); visor.showModal(); } const m = e.target.closest('[data-foto]'); if (m) verFoto(fi + Number(m.dataset.foto)); });
  visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') verFoto(fi + 1); if (e.key === 'ArrowLeft') verFoto(fi - 1); });
  let x0; visor.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true }); visor.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) verFoto(fi + (dx < 0 ? 1 : -1)); });

  // Libro de Reclamaciones
  const f = $('[data-libro]');
  if (f) {
    const apo = $('[data-apoderado]', f), men = $('[data-menor]', f), er = $('[data-error]', f);
    const menor = () => { apo.hidden = !men.checked; $$('input', apo).forEach((i) => { i.disabled = !men.checked; }); };
    men.addEventListener('change', menor); menor();
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); er.hidden = true; $$('[aria-invalid]', f).forEach((i) => i.removeAttribute('aria-invalid'));
      const b = Object.fromEntries(new FormData(f)); b.menor = men.checked; b.conforme = f.conforme.checked;
      const btn = $('button.btn', f); btn.disabled = true;
      try {
        const r = await fetch('/api/reclamos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), d = await r.json();
        if (r.ok) { location.href = d.hoja; return; }
        er.textContent = d.error; er.hidden = false; const c = d.campo && f.elements[d.campo]; if (c?.setAttribute) { c.setAttribute('aria-invalid', 'true'); c.focus(); }
      } catch { er.textContent = 'No hay conexión. Tus datos siguen aquí, vuelve a intentar.'; er.hidden = false; }
      btn.disabled = false;
    });
  }
  $('[data-imprimir]')?.addEventListener('click', () => print());

  // En el celular, el candado se esconde al bajar para no tapar botones
  if (matchMedia('(max-width: 700px)').matches) { let y0 = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - y0) < 12) return; $('[data-admin]').classList.toggle('fuera', scrollY > y0 && scrollY > 200); y0 = scrollY; }, { passive: true }); }

  // Panel de administrador: se carga solo cuando se necesita
  const v = new URL(document.currentScript?.src || $('script[src^="/js/app.js"]').src).search;
  $('[data-admin]').addEventListener('click', () => import('/js/admin.js' + v).then((m) => m.abrir()).catch(() => avisar('No se pudo abrir el panel. Vuelve a intentar.')));
})();
