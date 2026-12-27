import { NEGOCIO, RUTAS, LITROS, FICHAS, soles, porMayor } from './datos.js';

const negocio = (o) => ({
  '@type': ['IceCreamShop', 'WholesaleStore'], '@id': o + '/#negocio', name: NEGOCIO.nombre, alternateName: NEGOCIO.otroNombre, legalName: NEGOCIO.razonSocial, taxID: NEGOCIO.ruc,
  url: o + '/', logo: o + '/assets/img/icono-512.png', image: o + '/assets/img/compartir.jpg', telephone: NEGOCIO.telefonos[0][1], email: NEGOCIO.correo, priceRange: 'S/ 50 - S/ 110 por bandeja', currenciesAccepted: 'PEN',
  description: 'Heladería artesanal peruana en Lima. Vende helados por bandeja y por mayor, hielo en cubos y jalea para raspadilla, y ofrece catering, visitas guiadas y maquila. Coordina envíos a la costa y la sierra.',
  address: { '@type': 'PostalAddress', streetAddress: NEGOCIO.calle, addressLocality: NEGOCIO.distrito, addressRegion: 'Lima', postalCode: NEGOCIO.postal, addressCountry: 'PE' },
  geo: { '@type': 'GeoCoordinates', latitude: NEGOCIO.coordenadas[0], longitude: NEGOCIO.coordenadas[1] }, hasMap: NEGOCIO.mapa,
  areaServed: [{ '@type': 'City', name: 'Lima' }, { '@type': 'AdministrativeArea', name: 'Callao' }, { '@type': 'Country', name: 'Perú' }],
  location: { '@type': 'IceCreamShop', name: 'Nato Helados, módulo Santa Clara', address: { '@type': 'PostalAddress', streetAddress: 'Qhatu Plaza, Santa Clara', addressLocality: 'Ate', addressRegion: 'Lima', addressCountry: 'PE' } },
  sameAs: NEGOCIO.redes.map(([, u]) => u), hasMenu: o + RUTAS.helados,
  makesOffer: Object.values(FICHAS).map((f) => ({ '@type': 'Offer', itemOffered: { '@type': f.tipo, name: f.nombre, url: o + f.ruta } })),
});
export const ldPreguntas = (lista) => ({ '@type': 'FAQPage', mainEntity: lista.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
export const ldMigas = (lista) => (o) => ({ '@type': 'BreadcrumbList', itemListElement: lista.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: o + h })) });
export const ldSabor = (s, dcto) => (o) => ({
  '@type': 'Product', '@id': `${o}${RUTAS.helados}${s.slug}/#producto`, name: `Helado de ${s.nombre}`, description: s.descripcion, sku: s.codigo, category: 'Helado artesanal', brand: { '@type': 'Brand', name: NEGOCIO.nombre },
  image: s.foto ? new URL(s.foto, o).href : o + '/assets/img/compartir.jpg', size: `${LITROS} L`,
  offers: { '@type': 'Offer', url: `${o}${RUTAS.helados}${s.slug}/`, price: s.precio.toFixed(2), priceCurrency: 'PEN', availability: `https://schema.org/${s.stock > 0 ? 'InStock' : 'MadeToOrder'}`, itemCondition: 'https://schema.org/NewCondition', seller: { '@id': o + '/#negocio' } },
});
export const ldLista = (sabores) => (o) => ({ '@type': 'ItemList', name: 'Sabores de helado artesanal', numberOfItems: sabores.length, itemListElement: sabores.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.nombre, url: `${o}${RUTAS.helados}${s.slug}/` })) });
export const ldServicio = (f) => (o) => (f.tipo === 'Service'
  ? { '@type': 'Service', name: f.nombre, serviceType: f.nombre, description: f.meta, url: o + f.ruta, provider: { '@id': o + '/#negocio' }, image: o + f.foto, areaServed: { '@type': 'City', name: 'Lima' } }
  : { '@type': 'WebPage', name: f.titulo, description: f.meta, url: o + f.ruta, about: { '@type': 'Thing', name: f.nombre } });

export const ldProvincias = (ciudades) => (o) => ({ '@type': 'Service', name: 'Helados por mayor para provincias', serviceType: 'Venta de helados por mayor', description: 'Envíos coordinados caso por caso desde Lima a ciudades de la costa y la sierra del Perú.', url: o + RUTAS.provincias, provider: { '@id': o + '/#negocio' }, areaServed: ciudades.map((c) => ({ '@type': 'City', name: c })) });

export const grafo = (p, o) => ({ '@context': 'https://schema.org', '@graph': [negocio(o), { '@type': 'WebSite', '@id': o + '/#web', url: o + '/', name: NEGOCIO.nombre, inLanguage: 'es-PE', publisher: { '@id': o + '/#negocio' } }, ...(p.datos || []).map((d) => (typeof d === 'function' ? d(o) : d))] });

export function sitemap(o, sabores) {
  const hoy = new Date().toISOString().slice(0, 10);
  const u = (ruta, f, pri) => `<url><loc>${o}${ruta}</loc><lastmod>${f}</lastmod><priority>${pri}</priority></url>`;
  const ultima = sabores.reduce((m, s) => ((s.actualizado || '') > m ? s.actualizado : m), '').slice(0, 10) || hoy;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u('/', ultima, '1.0')}${[RUTAS.helados, RUTAS.mayor, RUTAS.provincias].map((r) => u(r, ultima, '0.9')).join('')}${[...Object.values(FICHAS).map((f) => f.ruta), RUTAS.nosotros].map((r) => u(r, ultima, '0.8')).join('')}${sabores.map((s) => u(`${RUTAS.helados}${s.slug}/`, (s.actualizado || ultima).slice(0, 10), '0.6')).join('')}${u(RUTAS.libro, ultima, '0.2')}</urlset>`;
}
// Se permite a buscadores y asistentes de IA. Solo se excluye la parte privada.
export const robots = (o) => `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /libro-de-reclamaciones/hoja/\n\nSitemap: ${o}/sitemap.xml\n`;

export function llms(o, sabores, dcto) {
  const min = Math.min(...sabores.map((s) => s.precio));
  const lista = (t) => sabores.filter((s) => s.tipo === t).map((s) => `- [${s.nombre}](${o}${RUTAS.helados}${s.slug}/): ${s.descripcion} Bandeja de ${LITROS} L, ${soles(s.precio)}.`).join('\n');
  return `# ${NEGOCIO.nombre}

> Heladería artesanal peruana en Lima. Vende ${sabores.length} sabores de helado por bandeja de ${LITROS} litros, desde ${soles(min)}, y por mayor desde ${soles(porMayor(min, dcto))}. También ofrece catering, visitas guiadas, maquila, hielo en cubos y jalea para raspadilla.

- Pedidos: WhatsApp ${NEGOCIO.telefonos[0][0]} (+${NEGOCIO.whatsapp}), correo ${NEGOCIO.correo}
- Dirección: ${NEGOCIO.direccion}
- Módulo de venta: Qhatu Plaza, Santa Clara, Ate, Lima
- Cobertura: Lima y Callao. A ciudades de la costa y la sierra se coordina caso por caso.
- Razón social: ${NEGOCIO.razonSocial}, RUC ${NEGOCIO.ruc}

## Páginas
- [Catálogo de helados](${o}${RUTAS.helados})
- [Helados por mayor, distribución y eventos](${o}${RUTAS.mayor})
- [Pedidos a provincias, costa y sierra](${o}${RUTAS.provincias})
${Object.values(FICHAS).map((f) => `- [${f.nombre}](${o}${f.ruta}): ${f.meta}`).join('\n')}
- [Quiénes somos](${o}${RUTAS.nosotros})

## Sabores de crema
${lista('crema')}

## Sabores al agua
${lista('agua')}

## Sabores con leche vegetal
Cualquier sabor del catálogo se puede preparar con leche vegetal, a pedido.
${lista('vegetal')}
`;
}
