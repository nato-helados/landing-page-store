# Nato Helados: tienda web

Página principal estilo e-shop, hecha en HTML, CSS y JavaScript sin dependencias.
Abre `index.html` en el navegador. Es un solo archivo con todo incrustado (estilos, código,
catálogo, fuentes e imágenes), así que funciona aunque se abra sola, se copie o se adjunte.

## Cómo editar
1. Cambia `plantilla.html`, `css/styles.css`, `js/app.js` o lo que haya en `assets/`.
2. Regenera las páginas: `python3 scripts/build_page.py` (arma `index.html`, `404.html` y `sitemap.xml`).
3. No edites `index.html` ni `404.html` a mano: el script los sobrescribe.
4. Si publicas con un dominio propio, cambia `SITE_URL` en `scripts/build_page.py` para que el sitemap apunte a él.

## Qué hay
- `index.html`: la página lista para abrir o publicar (generada).
- `plantilla.html`: la estructura de la página (inicio, vitrina, fotos, negocios, contacto).
- `404.html` / `plantilla-404.html`: página para enlaces que no existen, con el mismo estilo.
- `sitemap.xml`: mapa del sitio para buscadores (generado).
- `.gitignore`: solo deja subir los archivos de la web; el Excel y cualquier otro archivo quedan fuera.
- `css/styles.css`: estilos. Colores del logo: verde `#0A4C28` y celeste `#A5CCD1`.
- `js/app.js`: filtros (abre en "Los más pedidos"), búsqueda, orden, carrito, aviso de cookies y envío del pedido por WhatsApp al 967 163 777. El pedido solo se guarda en el navegador si el visitante acepta el aviso de cookies.
- `assets/catalogo.js`: los 89 sabores con ventas en 2026, sacados de la hoja INVENTARIO del Excel.
- `assets/img/`: logo sin fondo y fotos tomadas de Instagram y TikTok de @natohelados.
- `assets/fonts/`: Grandstander y Bricolage Grotesque (licencia SIL OFL), servidas localmente.

## Actualizar el catálogo
```
python3 scripts/build_catalog.py "NATO HELADOS oficial 26.xlsm"
```
Luego corre `python3 scripts/build_page.py` para que el cambio llegue a `index.html`.
Toma precio por bandeja y stock de INVENTARIO. Sabor con stock = disponible; sin stock = "por encargo".
Para un sabor nuevo, agrega su código en `SABORES` dentro del script (nombre, color, topping).

## Pendiente
- Las fotos vienen de capturas de las redes (480×600). Para producción conviene usar los originales.
- El pedido no cobra en línea: arma el mensaje y lo abre en WhatsApp.

## Despliegue en Cloudflare Workers
Cada push a `main` se publica solo, con Workers Builds. Configuración en el panel del Worker
(Settings → Build):
- Build command: puede quedar vacío. `wrangler.jsonc` ya le indica a Wrangler que corra
  `python3 scripts/build_page.py` antes de desplegar.
- Deploy command: `npx wrangler deploy`
- Root directory: vacío (raíz del repositorio)
- Variable de build `SITE_URL`: la dirección pública del sitio, para el sitemap y robots.txt.

El build arma `dist/` solo con `index.html`, `404.html`, `sitemap.xml` y `robots.txt`;
plantillas, scripts y demás archivos no se publican. La configuración está en `wrangler.jsonc`.
