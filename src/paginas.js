import { NEGOCIO, RUTAS, LITROS, TIPOS, FILTROS, FICHAS, GALERIAS, RECIEN, CIUDADES, MISION, VISION, preguntasInicio, soles, porMayor, wa } from './datos.js';
import { rutaArte } from './arte.js';
import { esc, icono, migas } from './plantilla.js';
import { ldPreguntas, ldMigas, ldSabor, ldLista, ldServicio, ldProvincias } from './seo.js';

/** Imagen redonda. Los sabores tienen dos tamaños: 320 y 640 px. */
export const circulo = (s, { carga = 'lazy', alt, clase = '', sizes = '(max-width: 640px) 44vw, 220px' } = {}) => {
  const src = s.foto || rutaArte(s), doble = src.startsWith('/assets/sabores/');
  return `<span class="circulo ${clase}"><img src="${esc(src)}"${doble ? ` srcset="${esc(src.replace('.webp', '-320.webp'))} 320w, ${esc(src)} 640w" sizes="${sizes}"` : ''} alt="${esc(alt ?? `Helado de ${s.nombre}`)}" width="640" height="640" loading="${carga}" decoding="async"${carga === 'eager' ? ' fetchpriority="high"' : ''}></span>`;
};
const ruta = (s) => `${RUTAS.helados}${s.slug}/`;
const botonAgregar = (s, clase = 'btn') => `<button type="button" class="${clase}" data-agregar="${s.codigo}" aria-label="Agregar ${esc(s.nombre)} a mi pedido">Agregar</button>`;

export const FILTRAR = {
  pedidos: (l) => l.toSorted((a, b) => a.rank - b.rank).slice(0, 15),
  todos: (l) => l.toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  crema: (l) => l.filter((s) => s.tipo === 'crema').sort((a, b) => a.orden - b.orden),
  agua: (l) => l.filter((s) => s.tipo === 'agua').sort((a, b) => a.orden - b.orden),
  vegetal: (l) => l.filter((s) => s.tipo === 'vegetal').sort((a, b) => a.orden - b.orden),
  peruano: (l) => l.filter((s) => s.peruano && s.tipo !== 'vegetal').sort((a, b) => a.orden_peru - b.orden_peru),
};
const tarjeta = (s, puestos, i) => `<li class="sabor" data-codigo="${s.codigo}" data-puestos='${JSON.stringify(puestos)}' data-nombre="${esc(s.nombre.toLowerCase())}"${i >= 0 ? '' : ' hidden'}>
<a class="sabor__foto" href="${ruta(s)}" tabindex="-1" aria-hidden="true">${circulo(s, { alt: '' })}</a>
<h3><a href="${ruta(s)}">${esc(s.nombre)}</a></h3>${s.stock > 0 ? '' : '<p class="encargo">Por encargo</p>'}
<div class="sabor__acc"><a href="${ruta(s)}" aria-label="Detalles de ${esc(s.nombre)}">Detalles</a><button type="button" data-presentacion="${s.codigo}" aria-label="Presentaciones de ${esc(s.nombre)}">Presentaciones</button></div>${botonAgregar(s, 'btn btn--chico')}</li>`;

/** Vitrina con filtros. El orden de cada filtro va en data-puestos para que el navegador solo reordene. */
export function vitrina(d, { nivel = 'h2', titulo = 'Nuestros sabores', filtro = 'pedidos', tope = 15 } = {}) {
  const orden = {};
  for (const [f] of FILTROS) FILTRAR[f](d.sabores).forEach((s, i) => { (orden[s.codigo] ||= {})[f] = i; });
  const lista = d.sabores.toSorted((a, b) => (orden[a.codigo][filtro] ?? 999) - (orden[b.codigo][filtro] ?? 999));
  return `<section class="vitrina ancho" id="sabores" data-vitrina><${nivel} class="titulo">${titulo}</${nivel}>
<div class="filtros"><div class="filtros__tiras" role="group" aria-label="Filtrar sabores">${FILTROS.map(([f, t]) => `<button type="button" data-filtro="${f}" aria-pressed="${f === filtro}">${t}</button>`).join('')}</div>
<label class="buscar">${icono('buscar')}<span class="oculto">Buscar un sabor</span><input type="search" placeholder="Buscar sabor" data-buscar></label></div>
<div class="nota-vegetal" data-nota-vegetal hidden><p>Elige cualquier sabor del catálogo y lo preparamos con leche vegetal, a pedido. Estos son los que ya hemos hecho.</p><a class="btn btn--linea" target="_blank" rel="noopener" href="${wa('Hola Nato Helados, quiero un sabor preparado con leche vegetal: ')}">Pedir mi sabor</a></div>
<ul class="sabores" data-sabores>${lista.map((s) => tarjeta(s, orden[s.codigo], (orden[s.codigo][filtro] ?? 999) < tope ? 0 : -1)).join('')}</ul>
<p class="sin-res" data-sin-res hidden>No encontramos ese sabor. <a target="_blank" rel="noopener" href="${wa('Hola Nato Helados, ¿pueden preparar este sabor? ')}">Pregúntanos si podemos prepararlo</a>.</p>
<p class="mas"><button type="button" class="btn btn--linea" data-mas>Ver todos los sabores</button></p></section>`;
}
const preguntas = (lista, titulo = 'Preguntas frecuentes') => `<section class="preguntas ancho"><h2 class="titulo">${titulo}</h2><div>${lista.map(([q, a]) => `<details name="faq"><summary>${esc(q)}${icono('abajo')}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
const doble = (precio, dcto) => `<span class="precio"><s aria-label="Precio regular ${soles(precio)}">${soles(precio)}</s> <strong>${soles(porMayor(precio, dcto))}</strong></span>`;

// El arco y la cereza del logo, alrededor de la foto principal.
const domo = '<svg class="domo" viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="3" d="M22 262A189 189 0 0 1 259 20M322 57A189 189 0 0 1 381 145"/><path stroke-width="4" d="M296 40c4-18 16-32 38-38"/><path fill="currentColor" stroke="none" d="M271 52c2-10 14-14 24-10 10-5 23-1 25 10 2 14-7 26-24 26s-27-12-25-26Z"/></svg>';
function portada(d) {
  const foto = (src, eager, extra = '') => `<div class="lam__arte" aria-hidden="true">${extra}<span class="circulo"><img src="/assets/fotos/${src}.webp" alt="" width="1100" height="1100" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span></div>`;
  const L = [
    ['verde', `<h1>Endulza tu momento con helados artesanales</h1><p>Hechos a mano en Lima. Elige tus sabores por bandeja y pide por WhatsApp.</p><div class="fila"><a class="btn btn--blanco" href="#sabores">Ver los sabores</a><a class="btn btn--clara" href="${RUTAS.mayor}">Comprar por mayor</a></div>`, foto('lamina-cono', true, domo)],
    ['crema', `<h2>Sabores del Perú</h2><p>Lúcuma, queso helado, algarrobina, chirimoya y más.</p><a class="btn" href="#sabores" data-ver-filtro="peruano">Ver sabores peruanos</a>`, foto('lamina-peru')],
    ['lila', `<h2>Por mayor pagas menos</h2><p>Bandeja de ${LITROS} litros desde ${doble(d.precioMin, d.descuento)}, para tu negocio.</p><a class="btn" href="${RUTAS.mayor}">Comprar por mayor</a>`, foto('lamina-vitrina')],
    ['rosa', `<h2>Llevamos la vitrina a tu evento</h2><p>Catering de helados para empresas, matrimonios y ferias.</p><a class="btn" href="${RUTAS.catering}">Ver catering</a>`, foto('lamina-eventos')],
    ['cielo', `<h2>Hielo y jalea para raspadilla</h2><p>Todo para tu verano, en un solo pedido.</p><div class="fila"><a class="btn" href="${RUTAS.jalea}">Ver jaleas</a><a class="btn btn--linea" href="${RUTAS.hielo}">Ver hielo</a></div>`, foto('lamina-verano')],
  ];
  return `<section class="portada" data-carrusel aria-roledescription="carrusel" aria-label="Novedades"><div class="portada__riel" data-riel>${L.map(([c, t, a], i) => `<div class="lam lam--${c}" role="group" aria-roledescription="lámina" aria-label="${i + 1} de ${L.length}"><div class="ancho lam__fila"><div class="lam__txt">${t}</div>${a}</div></div>`).join('')}</div>
<div class="portada__ctl ancho"><button type="button" data-ir="-1" aria-label="Anterior">${icono('izq')}</button><div class="puntos">${L.map((_, i) => `<button type="button" data-lam="${i}" aria-label="Lámina ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div><button type="button" data-ir="1" aria-label="Siguiente">${icono('der')}</button><button type="button" data-pausa aria-label="Pausar">${icono('pausa')}</button></div></section>`;
}

const bloqueMayor = (d, titulo = true) => `<section class="negocio" id="produccion"><div class="ancho">${titulo ? '<h2 class="titulo">Producción, distribución y eventos</h2>' : ''}<div class="negocio__fila">
<article><h3>Producción</h3><p>De la fábrica directo a tu negocio. Bandejas selladas y rotuladas con sabor y lote.</p><a href="${RUTAS.maquila}">Maquila para tu marca</a></article>
<article class="negocio__mayor"><h3>Mayorista</h3><p>Bandeja de ${LITROS} litros desde</p><p class="negocio__precio">${doble(d.precioMin, d.descuento)}</p><p class="fino">Combina los sabores que quieras.</p><a class="btn btn--blanco" target="_blank" rel="noopener" href="${wa('Hola Nato Helados, quiero comprar por mayor para mi negocio. Cantidad y ciudad: ')}">Cotizar por mayor</a></article>
<article><h3>Distribución y eventos</h3><p>Atendemos Lima y coordinamos envíos a la costa y la sierra. También vamos a ferias y celebraciones.</p><a href="${RUTAS.provincias}">Pedidos a provincias</a></article></div></div></section>`;
const bloqueServicios = () => `<section class="servicios ancho"><h2 class="titulo">Servicios</h2><ul>${[FICHAS.catering, FICHAS.visita, FICHAS.maquila].map((f) => `<li><a href="${f.ruta}">${circulo(f, { alt: '' })}<h3>${f.h1}</h3><p>${f.bajada}</p></a></li>`).join('')}</ul></section>`;
const bloqueMision = () => `<section class="mision ancho" id="mision"><div><h2>Misión</h2><p>${MISION}</p></div><div><h2>Visión</h2><p>${VISION}</p></div></section>`;
export const bloqueLugares = () => `<section class="lugares ancho" id="encuentranos"><h2 class="titulo">Encuéntranos</h2><div class="lugares__fila">${GALERIAS.map((g) => {
  const fotos = g.fotos.map((t, i) => [`/assets/galeria/${g.id}-${i + 1}.webp`, t]);
  const ver = fotos.length > 1 ? `Ver ${fotos.length} fotos` : 'Ver foto';
  return `<article class="lugar"><button type="button" data-galeria='${esc(JSON.stringify(fotos))}' aria-label="${ver} de ${esc(g.titulo)}"><span class="lugar__img"><img src="/assets/galeria/${g.id}-portada.webp" alt="${esc(g.fotos[0])}" width="800" height="600" loading="lazy" decoding="async"><span class="lugar__n">${ver}</span></span></button><h3>${g.titulo}</h3><p>${g.texto}${g.mapa ? ` <a href="${g.mapa}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}</p></article>`;
}).join('')}</div></section>`;

export function inicio(d) {
  const mes = d.sabores.find((s) => s.codigo === d.saborMes);
  const recien = RECIEN.map((c) => d.sabores.find((s) => s.codigo === c)).filter(Boolean);
  const faq = preguntasInicio(d);
  return {
    ruta: '/', clase: 'p-inicio', titulo: 'Nato Helados | Helados artesanales y por mayor en Lima, Perú',
    meta: `Helados artesanales en Lima: ${d.total} sabores en bandejas de ${LITROS} litros, por mayor y para eventos. Catering, maquila, hielo y pedidos a provincias.`,
    datos: [ldLista(FILTRAR.pedidos(d.sabores)), ldPreguntas(faq)],
    cuerpo: `${portada(d)}
${mes ? `<section class="mes ancho">${circulo(mes, { alt: `Helado de ${mes.nombre}, sabor del mes`, sizes: '(max-width: 640px) 80vw, 420px' })}<div><h2 class="titulo">Sabor del mes: ${esc(mes.nombre)}</h2><p>${esc(mes.descripcion)}</p><div class="fila"><button type="button" class="btn" data-agregar="${mes.codigo}" data-abre>Comprar</button><a class="btn btn--linea" href="${ruta(mes)}">Ver detalles</a></div></div></section>` : ''}
${vitrina(d)}
<section class="frescos" data-tira><div class="ancho frescos__cab"><div><h2 class="titulo">Recién salidos de máquina</h2><p>Fotos de nuestro taller, sabor por sabor.</p></div><div class="flechas"><button type="button" data-mover="-1" aria-label="Ver anteriores">${icono('izq')}</button><button type="button" data-mover="1" aria-label="Ver siguientes">${icono('der')}</button></div></div>
<ul class="frescos__tira" data-tira-lista tabindex="0" aria-label="Sabores recién hechos">${recien.map((s) => `<li><a href="${ruta(s)}"><span class="circulo ovalo"><img src="/assets/fotos/recien/${s.slug}.webp" alt="" width="420" height="560" loading="lazy" decoding="async"></span><span>${esc(s.nombre)}</span></a></li>`).join('')}</ul></section>
${bloqueServicios()}${bloqueMayor(d)}${bloqueMision()}${bloqueLugares()}${preguntas(faq)}`,
  };
}

export function catalogo(d) {
  const m = [['Inicio', '/'], ['Helados artesanales', RUTAS.helados]];
  return {
    ruta: RUTAS.helados, titulo: `Helados artesanales: ${d.total} sabores por bandeja | Nato Helados`,
    meta: `Catálogo de helados artesanales en Lima: cremas, al agua, con leche vegetal y sabores peruanos. Bandejas de ${LITROS} litros. Pide por WhatsApp.`,
    datos: [ldMigas(m), ldLista(FILTRAR.todos(d.sabores))],
    cuerpo: `${migas(m)}<div class="intro ancho"><h1>Helados artesanales</h1><p>Se venden por litro, en bandejas de ${LITROS} litros. Toca un sabor para ver su presentación y precio.</p></div>${vitrina(d, { titulo: 'Elige tu sabor', tope: 20 })}${bloqueMayor(d)}`,
  };
}

const NUTRI = [['porcion', 'Porción'], ['energia', 'Energía'], ['grasas', 'Grasas totales'], ['saturadas', 'Grasas saturadas'], ['carbohidratos', 'Carbohidratos'], ['azucares', 'Azúcares'], ['proteinas', 'Proteínas'], ['sodio', 'Sodio']];
export function sabor(d, s) {
  const m = [['Inicio', '/'], ['Helados artesanales', RUTAS.helados], [s.nombre, ruta(s)]];
  let n = null; try { n = s.nutricion ? JSON.parse(s.nutricion) : null; } catch { /* dato mal cargado: se trata como vacío */ }
  const filas = n ? NUTRI.filter(([k]) => n[k]) : [];
  const parecidos = d.sabores.filter((x) => x.codigo !== s.codigo && x.motivos.split(',').some((y) => s.motivos.split(',').includes(y))).sort((a, b) => a.rank - b.rank);
  const otros = [...parecidos, ...FILTRAR.pedidos(d.sabores).filter((x) => x.codigo !== s.codigo && !parecidos.includes(x))].slice(0, 5);
  const min = s.nombre.toLowerCase().replace(', línea comercial', ''), linea = s.nombre.includes('línea comercial') ? ', línea comercial' : '';
  return {
    ruta: ruta(s), titulo: `Helado de ${min} por bandeja${linea} | Nato Helados`,
    meta: `${s.descripcion} Bandeja de ${LITROS} litros a ${soles(s.precio)}, por mayor ${soles(porMayor(s.precio, d.descuento))}. Pide en Lima o consulta a provincia.`,
    datos: [ldMigas(m), ldSabor(s, d.descuento)],
    cuerpo: `${migas(m)}<section class="ficha ancho">${circulo(s, { carga: 'eager', sizes: '(max-width: 860px) 82vw, 560px' })}<div class="ficha__txt"><h1>${esc(s.nombre)}</h1><p class="ficha__desc">${esc(s.descripcion)}</p>
<p class="ficha__tipo">${TIPOS[s.tipo]}${s.peruano ? ', sabor peruano' : ''}. ${s.stock > 0 ? 'Disponible.' : 'Por encargo.'}</p>
<table class="tabla"><caption>Presentación y precio</caption><thead><tr><th scope="col">Presentación</th><th scope="col">Unidad</th><th scope="col">Por mayor</th></tr></thead><tbody><tr><th scope="row">Bandeja de ${LITROS} litros</th><td>${soles(s.precio)}</td><td>${doble(s.precio, d.descuento)}</td></tr></tbody></table><p class="fino">Por mayor no hay un mínimo fijo: cuéntanos cuánto necesitas.</p>
<div class="fila">${botonAgregar(s)}<a class="btn btn--linea" target="_blank" rel="noopener" href="${wa(`Hola Nato Helados, quiero comprar ${s.nombre} por mayor. Cantidad: `)}">Cotizar por mayor</a></div>
${filas.length ? `<details class="ficha__mas" open><summary>Valor nutricional${icono('abajo')}</summary><table class="tabla"><tbody>${filas.map(([k, t]) => `<tr><th scope="row">${t}</th><td>${esc(n[k])}</td></tr>`).join('')}</tbody></table></details>` : ''}
<details class="ficha__mas"><summary>Ingredientes y alergias${icono('abajo')}</summary><p>${s.ingredientes ? esc(s.ingredientes) + ' ' : ''}En la planta usamos leche, frutos secos, maní y gluten. Si tienes una alergia, avísanos antes de comprar.</p></details></div></section>
<section class="otros ancho"><h2 class="titulo">También te puede gustar</h2><ul class="sabores sabores--fila">${otros.map((x) => `<li class="sabor"><a class="sabor__foto" href="${ruta(x)}" tabindex="-1" aria-hidden="true">${circulo(x, { alt: '' })}</a><h3><a href="${ruta(x)}">${esc(x.nombre)}</a></h3></li>`).join('')}</ul></section>`,
  };
}

export function ficha(f) {
  const m = [['Inicio', '/'], [f.nombre, f.ruta]];
  return {
    ruta: f.ruta, titulo: `${f.titulo} | Nato Helados`, meta: f.meta, datos: [ldMigas(m), ldServicio(f), ldPreguntas(f.preguntas)],
    cuerpo: `${migas(m)}<section class="ficha ficha--serv ancho">${circulo(f, { carga: 'eager', alt: f.nombre })}<div class="ficha__txt"><h1>${f.h1}</h1><p class="ficha__desc">${f.bajada}</p><div class="fila"><a class="btn" target="_blank" rel="noopener" href="${wa(f.mensaje)}">${f.boton}</a><a class="btn btn--linea" href="tel:${NEGOCIO.telefonos[0][1]}">Llamar</a></div>${f.nota ? `<p class="fino">${f.nota}</p>` : ''}</div></section>
<section class="puntos-serv"><dl class="ancho">${f.puntos.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl></section>
${f.pasos ? `<section class="pasos ancho"><h2 class="titulo">Cómo funciona</h2><ol>${f.pasos.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>` : ''}${preguntas(f.preguntas)}`,
  };
}

export function nosotros() {
  const m = [['Inicio', '/'], ['Quiénes somos', RUTAS.nosotros]];
  return {
    ruta: RUTAS.nosotros, titulo: 'Quiénes somos | Nato Helados, heladería artesanal en Lima', meta: 'Nato Helados es una heladería artesanal peruana de San Martín de Porres, Lima. Conoce nuestra misión, visión y forma de trabajar.', datos: [ldMigas(m)],
    cuerpo: `${migas(m)}<section class="ficha ficha--serv ancho"><span class="circulo"><img src="/assets/fotos/nosotros.webp" alt="Helado saliendo de la máquina en el taller de Nato Helados" width="800" height="800" fetchpriority="high"></span><div class="ficha__txt"><h1>Quiénes somos</h1><p class="ficha__desc">Sabor que se siente, hecho a mano. Somos una heladería artesanal peruana de San Martín de Porres, Lima.</p><p>Producimos, distribuimos y apoyamos al emprendedor. Hacemos clásicos y recetas peruanas como lúcuma, algarrobina, queso helado y pisco sour.</p><div class="fila"><a class="btn" href="${RUTAS.helados}">Ver sabores</a><a class="btn btn--linea" href="${RUTAS.visita}">Visitar la planta</a></div></div></section>${bloqueMision()}${bloqueServicios()}${bloqueLugares()}`,
  };
}

export function mayor(d) {
  const m = [['Inicio', '/'], ['Producción, distribución y eventos', RUTAS.mayor]];
  const faq = [
    ['¿Cuánto cuesta el helado por mayor?', `La bandeja de ${LITROS} litros cuesta desde ${soles(d.precioMin)} por unidad y desde ${soles(porMayor(d.precioMin, d.descuento))} por mayor.`],
    ['¿Puedo combinar sabores en un pedido por mayor?', 'Sí. Armas el pedido con los sabores que quieras del catálogo.'],
    ['¿Cómo hago un pedido?', 'Agrega tus bandejas en la web y envíalas por WhatsApp. Te confirmamos disponibilidad, precio y entrega.'],
    ['¿Hay un pedido mínimo?', 'No hay un mínimo fijo. Cuéntanos cuánto necesitas y te cotizamos.'],
    ['¿Entregan en mi distrito?', 'Dinos tu distrito al pedir. Te confirmamos el costo y la hora de entrega.'],
  ];
  const top = FILTRAR.pedidos(d.sabores).slice(0, 8);
  return {
    ruta: RUTAS.mayor, titulo: 'Helados por mayor en Lima: producción y eventos | Nato Helados', meta: `Distribuidor de helados artesanales por mayor en Lima. Bandejas de ${LITROS} litros desde ${soles(porMayor(d.precioMin, d.descuento))} para heladerías, bodegas, cafeterías y restaurantes.`, datos: [ldMigas(m), ldPreguntas(faq)],
    cuerpo: `${migas(m)}<div class="intro ancho"><h1>Producción, distribución y eventos</h1><p>Helados artesanales por mayor para heladerías, bodegas, cafeterías y restaurantes.</p></div>${bloqueMayor(d, false)}
<section class="ancho otros"><h2 class="titulo">Lo que más piden los negocios</h2><div class="tabla-ancha"><table class="tabla"><thead><tr><th scope="col">Sabor</th><th scope="col">Bandeja de ${LITROS} litros</th><th scope="col">Por mayor</th></tr></thead><tbody>${top.map((s) => `<tr><th scope="row"><a href="${ruta(s)}">${esc(s.nombre)}</a></th><td>${soles(s.precio)}</td><td>${doble(s.precio, d.descuento)}</td></tr>`).join('')}</tbody></table></div><p class="mas"><a class="btn btn--linea" href="${RUTAS.helados}">Ver los ${d.total} sabores</a></p></section>${bloqueLugares()}${preguntas(faq)}`,
  };
}

export function provincias(d) {
  const m = [['Inicio', '/'], ['Helados por mayor', RUTAS.mayor], ['Pedidos a provincias', RUTAS.provincias]];
  const faq = [
    ['¿Envían helados a provincias?', 'Lo coordinamos caso por caso. Depende de tu ciudad, la cantidad y la fecha. Escríbenos y te decimos si llegamos y cuánto cuesta.'],
    ['¿Quién puede pedir desde provincia?', 'Heladerías, bodegas, cafeterías, restaurantes, hoteles y organizadores de eventos.'],
    ['¿Pueden fabricar con mi marca para vender en mi ciudad?', 'Sí, con el servicio de maquila.'],
  ];
  const zona = (t, l) => `<div><h2>${t}</h2><ul class="ciudades">${l.map((c) => `<li><a target="_blank" rel="noopener" href="${wa(`Hola Nato Helados, quiero cotizar un envío de helados a ${c}. Cantidad de bandejas: `)}">${c}</a></li>`).join('')}</ul></div>`;
  return {
    ruta: RUTAS.provincias, titulo: 'Helados por mayor para provincias: costa y sierra | Nato Helados',
    meta: `Helados artesanales por mayor desde Lima para ciudades de la costa y la sierra del Perú, como Trujillo, Arequipa, Cusco y Huancayo. Cotiza tu envío por WhatsApp.`,
    datos: [ldMigas(m), ldProvincias([...CIUDADES.costa, ...CIUDADES.sierra]), ldPreguntas(faq)],
    cuerpo: `${migas(m)}<div class="intro ancho"><h1>Helados por mayor para provincias</h1><p>Producimos en Lima y coordinamos envíos a la costa y la sierra, caso por caso. Toca tu ciudad para cotizar por WhatsApp.</p></div>
<section class="zonas ancho">${zona('Costa', CIUDADES.costa)}${zona('Sierra', CIUDADES.sierra)}</section>
<section class="pasos ancho"><h2 class="titulo">Cómo funciona</h2><ol><li><h3>Escríbenos</h3><p>Ciudad, sabores y número de bandejas.</p></li><li><h3>Cotizamos</h3><p>Te decimos si llegamos, el costo del envío y la fecha.</p></li><li><h3>Despachamos</h3><p>Preparamos tus bandejas selladas y rotuladas.</p></li></ol><p class="fila"><a class="btn" href="${RUTAS.helados}">Elegir sabores</a><a class="btn btn--linea" target="_blank" rel="noopener" href="${wa('Hola Nato Helados, quiero cotizar un envío a provincia. Ciudad y cantidad: ')}">Mi ciudad no está en la lista</a></p></section>${preguntas(faq)}`,
  };
}

export function privacidad() {
  const m = [['Inicio', '/'], ['Privacidad', RUTAS.privacidad]];
  return {
    ruta: RUTAS.privacidad, titulo: 'Privacidad | Nato Helados', meta: 'Qué datos usa la web de Nato Helados y para qué.', datos: [ldMigas(m)],
    cuerpo: `${migas(m)}<article class="legal ancho"><h1>Privacidad</h1><p>Responsable: ${NEGOCIO.razonSocial}, RUC ${NEGOCIO.ruc}, ${NEGOCIO.direccion}.</p>
<h2>Tu pedido</h2><p>Se guarda solo en tu navegador, si lo aceptas. No lo recibimos hasta que tú lo envías por WhatsApp.</p>
<h2>Libro de Reclamaciones</h2><p>Los datos de la hoja se usan solo para atender tu reclamo o queja y cumplir la ley. Los conservamos al menos dos años, como pide el reglamento. Podemos entregarlos a INDECOPI si lo solicita.</p>
<h2>Visitas</h2><p>Medimos visitas de forma agregada, sin cookies de publicidad.</p>
<h2>Tus derechos</h2><p>Puedes pedir acceso, corrección o eliminación de tus datos en <a href="mailto:${NEGOCIO.correo}">${NEGOCIO.correo}</a>, según la Ley 29733.</p></article>`,
  };
}
export const noEncontrada = () => ({
  ruta: '/404/', titulo: 'Página no encontrada | Nato Helados', meta: 'Esta página no existe.', noindex: true,
  cuerpo: `<section class="ficha ficha--serv ancho">${circulo({ foto: '/assets/sabores/chocolate-cacao.webp', nombre: '' }, { alt: '', carga: 'eager' })}<div class="ficha__txt"><h1>Esta página se derritió</h1><p class="ficha__desc">El enlace no existe o cambió de lugar.</p><div class="fila"><a class="btn" href="${RUTAS.helados}">Ver sabores</a><a class="btn btn--linea" href="/">Ir al inicio</a></div></div></section>`,
});
