# Nato Helados: tienda web

Web de Nato Helados en https://natohelados.whapgo.com. Es un Worker de Cloudflare que arma las páginas con los datos de una base D1. No usa frameworks.

## Qué hay
- `src/`: el Worker.
  - `datos.js`: dirección, teléfonos, menú, servicios, preguntas, ciudades y galerías. **Los textos se editan aquí.**
  - `paginas.js`, `plantilla.js`: las páginas. `seo.js`: datos para Google y asistentes de IA, `sitemap.xml`, `robots.txt` y `llms.txt`.
  - `reclamos.js`: Libro de Reclamaciones. `api.js`: panel de administrador y reclamos. `arte.js`: dibujo de respaldo para sabores nuevos sin foto.
  - `catalogo-base.js` y `version.js`: generados, no se editan a mano.
- `css/`, `js/`: estilos y código del navegador.
- `assets/sabores/`: círculos de cada sabor (mitad helado, mitad ingrediente). `assets/fotos/`: portada, servicios y "Recién salidos". `assets/galeria/`: fotos de "Encuéntranos". `assets/img/`: logo y fotos originales de redes.
- `migraciones/`: tablas de la base. `pruebas/`: pruebas automáticas.

## Precios, stock y nombres
Se cambian en la web: candado de la esquina inferior izquierda, usuario `admin`. El cambio se ve en menos de un minuto.
La carga inicial salió de la hoja INVENTARIO del Excel. Para regenerarla: `python3 scripts/build_catalog.py "NATO HELADOS oficial 26.xlsm"`. Eso no modifica una base que ya tiene sabores.

## Probar en tu computadora
```
npm install
npm run dev
npm test
```
En local no hay administrador hasta crear uno con `scripts/clave-admin.mjs`.

## Publicar
Cada push a `main` se publica solo con Workers Builds. `wrangler.jsonc` corre `scripts/build_page.py`, que arma `dist/`.
- Deploy command en el panel: `npx wrangler deploy`. Build command: vacío.
- Al pasar a natohelados.com, cambia `SITIO` en `wrangler.jsonc` y agrega el dominio en el panel del Worker.

## Agregar fotos a una galería
1. Sube la imagen como `assets/galeria/<galeria>-<número>.webp`, con el número siguiente.
2. Agrega su texto en `GALERIAS`, dentro de `src/datos.js`, en el mismo orden.

## Imágenes de los sabores
La mitad del helado sale de fotos del taller. En los sabores que aún no tienen foto propia se usa la textura de otra foto con el color del sabor.
El ingrediente es una foto (lúcuma y galleta) o un render 3D propio. Son imágenes referenciales.
Tipografía: Montserrat, licencia SIL OFL.
