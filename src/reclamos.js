// Libro de Reclamaciones virtual.
// Base: Ley 29571, D.S. 011-2011-PCM y sus modificatorias (006-2014, 058-2017 y 101-2022-PCM).
import { NEGOCIO, RUTAS } from './datos.js';
import { esc, icono, migas } from './plantilla.js';
import { ldMigas } from './seo.js';

export const PLAZO = 15; // días hábiles, improrrogables
const LIMA = -5 * 3600e3;
export const fechaLima = (d = new Date()) => new Date(d.getTime() + LIMA).toISOString().slice(0, 10);
const iso = (d) => d.toISOString().slice(0, 10);
function pascua(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
  const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7;
  const l = i - j, mes = 3 + Math.floor((l + 40) / 44);
  return new Date(Date.UTC(a, mes - 1, l + 28 - 31 * Math.floor(mes / 4)));
}
export function feriados(a) {
  const p = pascua(a), menos = (n) => iso(new Date(p.getTime() - n * 864e5));
  return new Set([...['01-01', '05-01', '06-07', '06-29', '07-23', '07-28', '07-29', '08-06', '08-30', '10-08', '11-01', '12-08', '12-09', '12-25'].map((x) => `${a}-${x}`), menos(3), menos(2)]);
}
export function sumarHabiles(desde, n) {
  const d = new Date(desde + 'T00:00:00Z');
  while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6 && !feriados(d.getUTCFullYear()).has(iso(d))) n--; }
  return iso(d);
}
export const verFecha = (f) => (f ? f.split('-').reverse().join('/') : '');

const campo = (n, t, { tipo = 'text', req = true, auto = '', max = 120, extra = '', ayuda = '' } = {}) => `<label class="campo"><span>${t}${req ? '' : ' <em>(opcional)</em>'}</span><input name="${n}" type="${tipo}"${req ? ' required' : ''} maxlength="${max}"${auto ? ` autocomplete="${auto}"` : ''} ${extra}>${ayuda ? `<small>${ayuda}</small>` : ''}</label>`;
const area = (n, t, ayuda) => `<label class="campo campo--todo"><span>${t}</span><textarea name="${n}" required maxlength="3000" rows="4"></textarea><small>${ayuda}</small></label>`;

export function paginaLibro() {
  const m = [['Inicio', '/'], ['Libro de Reclamaciones', RUTAS.libro]];
  return {
    ruta: RUTAS.libro, titulo: 'Libro de Reclamaciones | Nato Helados', meta: `Libro de Reclamaciones virtual de ${NEGOCIO.nombre} (${NEGOCIO.razonSocial}, RUC ${NEGOCIO.ruc}). Registra tu reclamo o queja y descarga tu hoja.`, datos: [ldMigas(m)],
    cuerpo: `${migas(m)}<section class="libro ancho"><div class="libro__cab">${icono('libro')}<div><h1>Libro de Reclamaciones</h1><p>Conforme a lo establecido en el Código de Protección y Defensa del Consumidor, este establecimiento cuenta con un Libro de Reclamaciones a tu disposición.</p><p class="fino">${NEGOCIO.razonSocial}, RUC ${NEGOCIO.ruc}. ${NEGOCIO.direccion}.</p></div></div>
<form data-libro novalidate><fieldset><legend>1. Tus datos</legend><div class="campos">
${campo('nombre', 'Nombre completo', { auto: 'name' })}
<div class="campo campo--doc"><label><span>Documento</span><select name="doc_tipo"><option>DNI</option><option>CE</option><option>Pasaporte</option><option>RUC</option></select></label><label><span>Número</span><input name="doc_numero" required maxlength="15" inputmode="text"></label></div>
${campo('domicilio', 'Domicilio', { auto: 'street-address', max: 200 })}${campo('telefono', 'Teléfono', { tipo: 'tel', auto: 'tel', max: 20 })}${campo('correo', 'Correo', { tipo: 'email', auto: 'email' })}
<label class="marca-ok campo--todo"><input type="checkbox" name="menor" data-menor><span>El consumidor es menor de edad</span></label></div>
<div class="campos" data-apoderado hidden>${campo('apoderado', 'Padre, madre o representante')}${campo('apoderado_domicilio', 'Su domicilio', { max: 200 })}${campo('apoderado_telefono', 'Su teléfono', { tipo: 'tel', max: 20 })}${campo('apoderado_correo', 'Su correo', { tipo: 'email' })}</div></fieldset>
<fieldset><legend>2. Lo que compraste</legend><div class="opciones"><label><input type="radio" name="bien" value="producto" checked><span>Producto</span></label><label><input type="radio" name="bien" value="servicio"><span>Servicio</span></label></div>
<div class="campos">${campo('monto', 'Monto reclamado en soles', { req: false, max: 12, extra: 'inputmode="decimal"' })}${campo('descripcion', 'Descripción del producto o servicio', { max: 300 })}</div></fieldset>
<fieldset><legend>3. Tu reclamo o queja</legend><div class="opciones opciones--alta"><label><input type="radio" name="tipo" value="reclamo" checked><span><b>Reclamo</b>Disconformidad con el producto o servicio.</span></label><label><input type="radio" name="tipo" value="queja"><span><b>Queja</b>Malestar por la atención, no por el producto o servicio.</span></label></div>
<div class="campos">${area('detalle', 'Detalle', 'Cuéntanos qué pasó y cuándo.')}${area('pedido', 'Pedido', 'Qué solución esperas.')}</div></fieldset>
<label class="marca-ok"><input type="checkbox" name="conforme" required><span>Confirmo que los datos son correctos y estoy conforme con el contenido de esta hoja. Equivale a mi firma.</span></label>
<input class="trampa" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="error" role="alert" data-error hidden></p><button class="btn">Registrar hoja</button>
<ul class="libro__notas"><li>Respondemos por escrito en un plazo máximo de ${PLAZO} días hábiles, improrrogable.</li><li>Presentar un reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para denunciar ante INDECOPI.</li></ul></form>
<noscript><p>Para registrar tu hoja, activa JavaScript o escribe a ${NEGOCIO.correo}.</p></noscript></section>`,
  };
}

export function paginaHoja(r) {
  const f = (t, v) => `<div><dt>${t}</dt><dd>${esc(v) || '—'}</dd></div>`;
  return {
    ruta: '/libro-de-reclamaciones/hoja/', noindex: true, clase: 'p-hoja', titulo: `Hoja de Reclamación ${r.codigo} | Nato Helados`, meta: 'Hoja de Reclamación',
    cuerpo: `<div class="hoja-acc ancho"><p>Tu hoja quedó registrada. Guarda una copia.</p><button type="button" class="btn" data-imprimir>Imprimir o guardar en PDF</button></div>
<article class="hoja ancho"><header><div><h1>Hoja de Reclamación</h1><p>Libro de Reclamaciones</p></div><dl>${f('N.°', r.codigo)}${f('Fecha', verFecha(r.fecha))}</dl></header>
<dl class="hoja__prov">${f('Proveedor', `${NEGOCIO.razonSocial} (${NEGOCIO.nombre})`)}${f('RUC', NEGOCIO.ruc)}${f('Establecimiento', NEGOCIO.direccion)}</dl>
<h2>1. Identificación del consumidor reclamante</h2><dl>${f('Nombre', r.nombre)}${f(r.doc_tipo, r.doc_numero)}${f('Domicilio', r.domicilio)}${f('Teléfono', r.telefono)}${f('Correo', r.correo)}${r.menor ? f('Padre, madre o representante', `${r.apoderado}. ${r.apoderado_domicilio}. ${r.apoderado_telefono}. ${r.apoderado_correo}`) : ''}</dl>
<h2>2. Identificación del bien contratado</h2><dl>${f('Tipo', r.bien === 'producto' ? 'Producto' : 'Servicio')}${f('Monto reclamado', r.monto ? 'S/ ' + r.monto : '')}${f('Descripción', r.descripcion)}</dl>
<h2>3. Detalle de la reclamación y pedido del consumidor</h2><dl>${f('Tipo', r.tipo === 'reclamo' ? 'Reclamo' : 'Queja')}${f('Detalle', r.detalle)}${f('Pedido', r.pedido)}${f('Conformidad', `Aceptada en línea por ${r.nombre} el ${verFecha(r.fecha)}`)}</dl>
<h2>4. Observaciones y acciones adoptadas por el proveedor</h2><dl>${f('Fecha de respuesta', verFecha(r.respuesta_fecha))}${f('Detalle', r.respuesta || `Pendiente. Fecha máxima: ${verFecha(r.vence)}`)}</dl>
<footer><p><b>Reclamo:</b> disconformidad relacionada a los productos o servicios. <b>Queja:</b> disconformidad no relacionada a los productos o servicios, o malestar o descontento respecto a la atención al público.</p><p>La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.</p><p>El proveedor debe dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles, el cual es improrrogable.</p></footer></article>`,
  };
}
const TXT = { nombre: 120, domicilio: 200, doc_numero: 15, telefono: 20, correo: 120, descripcion: 300, detalle: 3000, pedido: 3000 };
const APO = { apoderado: 120, apoderado_domicilio: 200, apoderado_telefono: 20, apoderado_correo: 120 };
const NOMBRES = { nombre: 'tu nombre', domicilio: 'tu domicilio', doc_numero: 'tu número de documento', telefono: 'tu teléfono', correo: 'tu correo', descripcion: 'la descripción', detalle: 'el detalle', pedido: 'tu pedido', apoderado: 'el nombre del representante', apoderado_domicilio: 'el domicilio del representante', apoderado_telefono: 'el teléfono del representante', apoderado_correo: 'el correo del representante' };

/** Valida los datos del formulario. Devuelve { error, campo } o { r }. */
export function validar(b) {
  const r = { menor: b.menor ? 1 : 0, monto: String(b.monto ?? '').trim().replace(',', '.') };
  for (const [k, max] of Object.entries({ ...TXT, ...(r.menor ? APO : {}) })) {
    r[k] = String(b[k] ?? '').trim();
    if (!r[k]) return { campo: k, error: `Falta ${NOMBRES[k]}.` };
    if (r[k].length > max) return { campo: k, error: `Acorta ${NOMBRES[k]} a ${max} caracteres.` };
    if (k.endsWith('correo') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r[k])) return { campo: k, error: `Revisa ${NOMBRES[k]}.` };
  }
  for (const k of Object.keys(APO)) r[k] ??= null;
  r.doc_tipo = ['DNI', 'CE', 'Pasaporte', 'RUC'].includes(b.doc_tipo) ? b.doc_tipo : 'DNI';
  if (r.doc_tipo === 'DNI' && !/^\d{8}$/.test(r.doc_numero)) return { campo: 'doc_numero', error: 'El DNI tiene 8 dígitos.' };
  if (r.telefono.replace(/\D/g, '').length < 6) return { campo: 'telefono', error: 'Revisa tu teléfono.' };
  if (r.monto && !/^\d{1,8}(\.\d{1,2})?$/.test(r.monto)) return { campo: 'monto', error: 'Escribe el monto solo con números.' };
  if (!['producto', 'servicio'].includes(b.bien) || !['reclamo', 'queja'].includes(b.tipo)) return { campo: 'tipo', error: 'Elige una opción.' };
  if (!b.conforme) return { campo: 'conforme', error: 'Marca tu conformidad para registrar la hoja.' };
  return { r: { ...r, bien: b.bien, tipo: b.tipo } };
}
