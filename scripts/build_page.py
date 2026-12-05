"""Arma index.html y 404.html como archivos únicos, con CSS, JS, catálogo, fuentes e imágenes incrustados,
y genera sitemap.xml.

Así la página se ve completa aunque se abra sola: con doble clic, desde una vista previa,
adjunta en un correo o copiada a otra carpeta.

Uso (desde la carpeta web):
    python3 scripts/build_page.py

Se edita plantilla.html, plantilla-404.html, css/styles.css, js/app.js y assets/;
index.html, 404.html y sitemap.xml se regeneran con este script.
"""
import base64
import datetime
import pathlib
import re

# Dirección pública del sitio, con / al final. Cámbiala si usas un dominio propio.
SITE_URL = 'https://nato-helados.github.io/landing-page-store/'

PAGINAS = [
    ('plantilla.html', 'index.html'),
    ('plantilla-404.html', '404.html'),
]

ROOT = pathlib.Path(__file__).resolve().parent.parent
MIME = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
    '.svg': 'image/svg+xml', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff',
}
_cache = {}


def data_uri(path):
    path = pathlib.Path(path).resolve()
    if path not in _cache:
        mime = MIME.get(path.suffix.lower())
        if not mime:
            raise SystemExit(f'Tipo de archivo no soportado: {path}')
        _cache[path] = f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')
    return _cache[path]


def inline_css(match):
    css_path = ROOT / match.group(1)
    css = css_path.read_text(encoding='utf-8')

    def url(m):
        ref = m.group(1)
        if ref.startswith(('data:', 'http:', 'https:', '#')):
            return m.group(0)
        return 'url("%s")' % data_uri(css_path.parent / ref)

    css = re.sub(r'url\(\s*"?([^")]+)"?\s*\)', url, css)
    return '<style>\n' + css + '\n</style>'


def inline_script(match):
    js = (ROOT / match.group(1)).read_text(encoding='utf-8')
    return '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>'


def armar(plantilla, salida):
    html = (ROOT / plantilla).read_text(encoding='utf-8')
    html = re.sub(r'\s*<link rel="preload"[^>]*>', '', html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
    html = re.sub(r'(src|href)="(assets/[^"]+)"', lambda m: f'{m.group(1)}="{data_uri(ROOT / m.group(2))}"', html)
    html = html.replace('<!doctype html>', f'<!doctype html>\n<!-- Generado por scripts/build_page.py desde {plantilla}. Para cambios, edita la plantilla y vuelve a correr el script. -->', 1)

    faltan = re.findall(r'(?:src|href)="((?:assets|css|js)/[^"]+)"', html)
    if faltan:
        raise SystemExit(f'{plantilla}: quedaron rutas sin incrustar: {faltan}')
    out = ROOT / salida
    out.write_text(html, encoding='utf-8')
    print(f'{salida} listo: {out.stat().st_size / 1024:.0f} KB')


def sitemap():
    hoy = datetime.date.today().isoformat()
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        '  <url>\n'
        f'    <loc>{SITE_URL}</loc>\n'
        f'    <lastmod>{hoy}</lastmod>\n'
        '    <changefreq>weekly</changefreq>\n'
        '    <priority>1.0</priority>\n'
        '  </url>\n'
        '</urlset>\n'
    )
    (ROOT / 'sitemap.xml').write_text(xml, encoding='utf-8')
    print(f'sitemap.xml listo: {SITE_URL}')


def main():
    for plantilla, salida in PAGINAS:
        armar(plantilla, salida)
    sitemap()


if __name__ == '__main__':
    main()
