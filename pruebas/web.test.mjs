import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/index.js';
import { sumarHabiles, feriados, validar } from '../src/reclamos.js';
import { FICHAS, RUTAS } from '../src/datos.js';
import sabores from '../src/catalogo-base.js';

const env = { SITIO: 'https://ejemplo.pe' }; // sin base de datos: prueba también el catálogo de respaldo
console.error = () => {};
const pedir = (r, o) => worker.fetch(new Request('https://ejemplo.pe' + r, o), env);
const rutas = [...Object.values(RUTAS), ...sabores.map((s) => `${RUTAS.helados}${s.slug}/`)];
const cont = (h, re) => (h.match(re) || []).length;

test('cada página responde y tiene lo que Google necesita', async () => {
  const titulos = new Set(), metas = new Set();
  for (const r of rutas) {
    const res = await pedir(r), h = await res.text();
    assert.equal(res.status, 200, r);
    assert.equal(cont(h, /<h1[ >]/g), 1, `${r}: debe haber un solo h1`);
    const t = /<title>(.*?)<\/title>/.exec(h)[1], m = /name="description" content="(.*?)"/.exec(h)[1];
    assert.ok(t.length <= 80, `${r}: título de ${t.length}`); assert.ok(m.length >= 40 && m.length <= 175, `${r}: descripción de ${m.length}`);
    assert.ok(!titulos.has(t), `título repetido: ${t}`); assert.ok(!metas.has(m), `descripción repetida: ${m}`); titulos.add(t); metas.add(m);
    assert.ok(h.includes(`<link rel="canonical" href="https://ejemplo.pe${r}">`), r);
    const ld = JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(h)[1]); assert.ok(ld['@graph'].length >= 2);
    assert.equal(cont(h, /<img(?![^>]* alt=)/g), 0, `${r}: imagen sin alt`);
    assert.ok(!/undefined|NaN|\[object/.test(h.replace(/<script.*?<\/script>/gs, '')), `${r}: texto roto`);
  }
});
test('no hay enlaces internos ni archivos rotos', async () => {
  const vistos = new Set();
  for (const r of rutas) for (const [, u] of (await (await pedir(r)).text()).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) vistos.add(u);
  for (const u of vistos) { if (fs.existsSync('.' + u) && fs.statSync('.' + u).isFile()) continue; assert.equal((await pedir(u)).status, 200, u); }
});
test('las fotos de las galerías existen', async () => {
  const h = (await (await pedir('/')).text()).replaceAll('&quot;', '"');
  const fotos = [...h.matchAll(/\["(\/assets\/galeria\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(fotos.length >= 15); for (const f of fotos) assert.ok(fs.existsSync('.' + f), f);
});
test('dirección completa, precios del Excel y sin horario', async () => {
  const h = await (await pedir('/')).text(), l = await (await pedir('/llms.txt')).text();
  assert.match(h, /Av\. Pedro Genaro Delgado 438/); assert.ok(!/horario|openingHours/i.test(h + l));
  assert.equal(Math.min(...sabores.map((s) => s.precio)), 50); assert.equal(Math.max(...sabores.map((s) => s.precio)), 110);
  assert.equal(sabores.length, 89); assert.ok(sabores.every((s) => s.nutricion === null));
});
test('sitemap, robots y llms.txt', async () => {
  const x = await (await pedir('/sitemap.xml')).text();
  assert.equal(cont(x, /<loc>/g), rutas.length - 1); // privacidad no va
  assert.match(await (await pedir('/robots.txt')).text(), /Sitemap: https:\/\/ejemplo\.pe\/sitemap\.xml/);
  assert.match(await (await pedir('/llms.txt')).text(), /Lúcuma/);
  assert.equal((await pedir('/no-existe/')).status, 404);
});
test('los precios no salen en la vitrina principal', async () => {
  const h = await (await pedir('/')).text(), v = h.slice(h.indexOf('data-vitrina'), h.indexOf('data-tira'));
  assert.ok(!v.includes('S/ '));
});
test('el orden de los filtros es el que pidió Ricardo', async () => {
  const h = await (await pedir('/')).text();
  const orden = (f, n) => [...h.matchAll(/data-codigo="(\w+)" data-puestos='(.*?)'/g)].map(([, c, p]) => [c, JSON.parse(p)[f]]).filter(([, p]) => p !== undefined).sort((a, b) => a[1] - b[1]).slice(0, n).map(([c]) => c);
  assert.deepEqual(orden('crema', 13), ['BROW', 'FRUB', 'LUCU', 'QHEA', 'OREO', 'RONP', 'CHCP', 'MENC', 'TCHC', 'AMAR', 'FROZ', 'CAPU', 'CHEF']);
  assert.deepEqual(orden('agua', 4), ['MARA', 'MANG', 'MAMO', 'PISC']);
  assert.deepEqual(orden('peruano', 4), ['QHEA', 'A94', 'ALGA', 'LUCU']);
});
test('plazo de 15 días hábiles con feriados del Perú', () => {
  assert.ok(feriados(2027).has('2027-03-25') && feriados(2027).has('2027-03-26')); // Jueves y Viernes Santo
  assert.equal(sumarHabiles('2026-12-28', 15), '2027-01-19'); // salta el 1 de enero
  assert.equal(sumarHabiles('2027-07-22', 15), '2027-08-18'); // salta 23, 28 y 29 de julio y 6 de agosto
});
test('la hoja de reclamación exige los datos mínimos', () => {
  const ok = { nombre: 'Ana', domicilio: 'Av. 1', doc_tipo: 'DNI', doc_numero: '12345678', telefono: '999888777', correo: 'a@b.pe', bien: 'producto', tipo: 'reclamo', descripcion: 'x', detalle: 'y', pedido: 'z', conforme: true };
  assert.ok(validar(ok).r);
  for (const k of ['nombre', 'domicilio', 'doc_numero', 'telefono', 'correo', 'descripcion', 'detalle', 'pedido', 'conforme']) assert.ok(validar({ ...ok, [k]: '' }).error, k);
  assert.equal(validar({ ...ok, menor: true }).campo, 'apoderado');
  assert.ok(validar({ ...ok, doc_numero: '123' }).error);
});
