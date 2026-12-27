"""Arma dist/, la carpeta que publica Cloudflare: estilos, código del navegador, fotos, tipografía y logo.

Wrangler lo corre solo antes de desplegar (ver "build" en wrangler.jsonc).
Las páginas no se generan aquí: las arma el Worker (src/) con los datos de la base.
Si css/ o js/ cambian, actualiza src/version.js para que los navegadores bajen la versión nueva.
"""
import hashlib, pathlib, shutil

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DIST = RAIZ / 'dist'
shutil.rmtree(DIST, ignore_errors=True)
DIST.mkdir()
for carpeta in ('css', 'js', 'assets'):
    shutil.copytree(RAIZ / carpeta, DIST / carpeta)
for archivo in ('_headers', 'manifiesto.webmanifest'):
    shutil.copy2(RAIZ / archivo, DIST / archivo)

h = hashlib.sha256()
for f in sorted([*(RAIZ / 'css').iterdir(), *(RAIZ / 'js').iterdir()]):
    h.update(f.read_bytes().replace(b'\r\n', b'\n'))
version, destino = f"export default '{h.hexdigest()[:10]}';\n", RAIZ / 'src/version.js'
if not destino.exists() or destino.read_text('utf-8') != version:
    destino.write_text(version, 'utf-8')
archivos = [f for f in DIST.rglob('*') if f.is_file()]
print(f'dist/ listo: {len(archivos)} archivos, {sum(f.stat().st_size for f in archivos) / 1e6:.1f} MB')
