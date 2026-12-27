"""Genera src/catalogo-base.js con la hoja INVENTARIO de 'NATO HELADOS oficial 26.xlsm' y scripts/catalogo.txt.

Uso: python3 scripts/build_catalog.py "ruta/NATO HELADOS oficial 26.xlsm"

Precio por bandeja y stock salen tal cual del Excel. Nombres, tipo, color, ingredientes y descripción, de catalogo.txt.
Este archivo es la carga inicial de la base de datos y el respaldo si la base no responde.
Después de esa carga, los precios y el stock se cambian desde el panel de administrador.
No publica cifras de venta: solo el puesto (rank) para "Los más pedidos".
"""
import json, pathlib, re, sys, unicodedata, warnings
import openpyxl
warnings.filterwarnings('ignore')
RAIZ = pathlib.Path(__file__).resolve().parent.parent
# Orden pedido por Ricardo en cada filtro. El resto va por ventas.
CREMAS = 'BROW FRUB LUCU QHEA OREO RONP CHCP MENC TCHC AMAR FROZ CAPU CHEF'.split()
AGUA = 'MARA MANG MAMO PISC'.split()
PERUANOS = 'QHEA A94 ALGA LUCU'.split()
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip('-')

ws = openpyxl.load_workbook(sys.argv[1], data_only=True)['INVENTARIO']
inv = {r[0]: dict(ventas=r[3], stock=r[4] or 0, precio=r[5]) for r in ws.iter_rows(min_row=6, min_col=2, max_col=7, values_only=True)
       if r[0] and r[1] and r[0] != 'Total' and isinstance(r[3], (int, float)) and r[3] > 0}
filas = [l.split('|') for l in (RAIZ / 'scripts/catalogo.txt').read_text('utf-8').splitlines() if l and l[0] != '#']
rank = {c: i for i, c in enumerate(sorted((f[0] for f in filas), key=lambda c: -inv[c]['ventas']), 1)}
pos = lambda lista, c: lista.index(c) + 1 if c in lista else 100 + rank[c]
entero = lambda n: int(n) if float(n).is_integer() else n
sabores = []
for c, nombre, tipo, peru, color, motivos, desc in filas:
    t, sl = dict(c='crema', a='agua', v='vegetal')[tipo], slug(nombre)
    foto = f'/assets/sabores/{sl}.webp'
    sabores.append(dict(codigo=c, slug=sl, nombre=nombre, tipo=t, peruano=int(peru), descripcion=desc, precio=entero(inv[c]['precio']), stock=int(inv[c]['stock']), visible=1, rank=rank[c],
        orden=pos(CREMAS if t == 'crema' else AGUA, c), orden_peru=pos(PERUANOS, c), color=color, motivos=motivos, foto=foto if (RAIZ / foto[1:]).exists() else None, ingredientes=None, nutricion=None))
assert len({s['slug'] for s in sabores}) == len(sabores)
(RAIZ / 'src/catalogo-base.js').write_text('// Generado por scripts/build_catalog.py. Carga inicial de la base de datos y respaldo si la base no responde.\nexport default ' + json.dumps(sabores, ensure_ascii=False, indent=0) + ';\n', 'utf-8')
print(len(sabores), 'sabores;', sum(s['stock'] > 0 for s in sabores), 'con stock;', sum(s['stock'] for s in sabores), 'bandejas;', sum(s['peruano'] for s in sabores), 'peruanos; precios', min(s['precio'] for s in sabores), 'a', max(s['precio'] for s in sabores))
print('sin foto:', [s['nombre'] for s in sabores if not s['foto']])
print('con ventas en el Excel y sin ficha:', [c for c in inv if c not in rank])
