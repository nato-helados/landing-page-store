"""Genera assets/catalogo.js desde la hoja INVENTARIO de 'NATO HELADOS oficial 26.xlsm'.

Uso: python3 scripts/build_catalog.py "ruta/NATO HELADOS oficial 26.xlsm"

Toma los sabores con ventas en el año (columna VENTAS > 0), su precio por bandeja
(columna PRECIO) y el stock (STOCK > 0 = disponible; 0 = se prepara por encargo).
Nombres, colores y toppings de la vitrina se definen en SABORES (abajo).
No publica cifras de venta: solo el puesto (rank) para ordenar por "los más pedidos".
"""
import json, sys, datetime, unicodedata
import openpyxl

# código: (nombre, color(es) de la crema, topping, peruano)
# topping: chips, nuts, fruit, berry, seeds, flakes, raisins, candy, marsh, caramel, cinnamon, None
SABORES = {
 'AGUA': ('Aguaymanto', ['#F2B233'], 'seeds', True),
 'ALGA': ('Algarrobina', ['#9A6845'], 'caramel', True),
 'AMAR': ('Amarena', ['#F3D9DC'], 'fruit', False),
 'CAPU': ('Capuccino', ['#C9A27E'], None, False),
 'CHCP': ('Chocochip', ['#F4EBDD'], 'chips', False),
 'FRES': ('Fresa', ['#F4A6B8'], 'fruit', False),
 'LUCU': ('Lúcuma', ['#E7B04A'], None, True),
 'MENC': ('Mentachip', ['#BFE6CF'], 'chips', False),
 'CHIR': ('Chirimoya', ['#F3EEDC'], 'seeds', True),
 'COCO': ('Coco', ['#F7F4EC'], 'flakes', False),
 'STRC': ('Stracciatella', ['#F6F1E6'], 'chips', False),
 'FROZ': ('Frozen', ['#8FD3E6'], 'marsh', False),
 'GUAN': ('Guanábana', ['#F5F2E8'], 'seeds', True),
 'MARA': ('Maracuyá', ['#F2C230'], 'seeds', True),
 'BROW': ('Brownie', ['#7A4D36'], 'chips', False),
 'OREO': ('Oreo', ['#EDEAE4'], 'chips', False),
 'PISC': ('Pisco sour', ['#EEF0D6'], None, True),
 'RONP': ('Ron con pasas', ['#E9D8B8'], 'raisins', False),
 'CHOC': ('Chocolate cacao', ['#5A3423'], None, False),
 'TRAM': ('Tramontana', ['#F1E3C9'], 'caramel', False),
 'TFSR': ('Trisabor de fresa', ['#F4A6B8', '#F7E9D7', '#D23B5A'], None, False),
 'VAIN': ('Vainilla', ['#F6E7C1'], None, False),
 'ARAN': ('Arándano', ['#7A4A8F'], 'berry', False),
 'BANS': ('Banana split', ['#F6E27A', '#F4A6B8', '#6B4330'], None, False),
 'CHOM': ('Chocomaní', ['#8B5A3C'], 'nuts', False),
 'FRUB': ('Frutos del bosque', ['#C04A78'], 'berry', False),
 'TOCI': ('Tocino del cielo', ['#F0B63E'], 'caramel', True),
 'QHEA': ('Queso helado', ['#F6EAD0'], 'cinnamon', True),
 'TCHC': ('Trisabor de chocolate', ['#3B2416', '#8B5A3C', '#F2E6D4'], None, False),
 'LUCA': ('Lúcuma con almendras', ['#E7B04A'], 'nuts', True),
 'FRRO': ('Frutos rojos, línea comercial', ['#D9536F'], 'fruit', False),
 'CHCA': ('Chococashú, línea comercial', ['#7B4E33'], 'nuts', False),
 'SELN': ('Selva negra', ['#4A2A1E'], 'fruit', False),
 'PIST': ('Pistacho', ['#B9C98A'], 'nuts', False),
 'CDAA': ('Cerveza de arándano', ['#6E3F7A'], None, False),
 'MAMC': ('Maracumango, línea comercial', ['#F5B83A'], None, False),
 'PANT': ('Panetón', ['#F2E2BE'], 'candy', True),
 'PECA': ('Pecanas', ['#D8B98C'], 'nuts', False),
 'DUPE': ('Dulce pecado', ['#7A3E2B'], 'caramel', False),
 'VAAL': ('Vainilla con almendras', ['#F6E7C1'], 'nuts', False),
 'MASO': ('Maracuyá sour', ['#F4D35E'], 'seeds', True),
 'SNIC': ('Snickers', ['#B98A5E'], 'nuts', False),
 'MAMO': ('Maracumango', ['#F6A93B'], None, False),
 'PIEL': ('Pie de limón', ['#EFE6A8'], 'flakes', False),
 'RPEP': ('Ron con pasas especial', ['#E2CCA4'], 'raisins', False),
 'EUCP': ('Eucalipto con piña', ['#D8EBB0'], None, False),
 'TUJA': ('Turrón con jalea de arándano', ['#E8C9A0'], 'berry', True),
 'DOCA': ('Dolce capriccio', ['#D9B48F'], 'chips', False),
 'FCHP': ('Fresa chips', ['#F4A6B8'], 'chips', False),
 'PISO': ('Pitahaya sour', ['#E0457B'], 'seeds', True),
 'PIFR': ('Pitahaya con fresa', ['#E86A9A'], 'seeds', False),
 'COLV': ('Coco', ['#F3F0E6'], 'flakes', False),
 'FBLV': ('Frutos del bosque', ['#B9507C'], 'berry', False),
 'VALV': ('Vainilla', ['#F3E4BE'], None, False),
 'LULV': ('Lúcuma', ['#E2AA48'], None, True),
 'MGFR': ('Mango con frambuesa', ['#F7B538', '#D23B5A'], None, False),
 'LUCB': ('Lúcuma con brownie', ['#E7B04A'], 'chips', True),
 'A94':  ('Alfajor', ['#E6C79C'], 'caramel', True),
 'TURR': ('Turrón', ['#E5B77A'], 'candy', True),
 'COCA': ('Cocada', ['#F3E6C8'], 'flakes', True),
 'CHEF': ('Cheesecake de fresa', ['#F6E3E0', '#E0607E'], None, False),
 'PICO': ('Piña colada', ['#F7EBB0'], 'flakes', False),
 'CHEM': ('Cheesecake de maracuyá', ['#F6EBD0', '#F2C230'], None, False),
 'FRRF': ('Frutos rojos con fresa', ['#D9536F', '#F4A6B8'], None, False),
 'YOAR': ('Yogurt con arándano', ['#EADCF0'], 'berry', False),
 'SULI': ('Suspiro limeño', ['#EBC78A'], 'caramel', True),
 'STEL': ('Siete semillas con lúcuma', ['#E2B55A'], 'seeds', True),
 'FRMA': ('Fresa con maracuyá', ['#F4A6B8', '#F2C230'], None, False),
 'LUFR': ('Lúcuma con frambuesa', ['#E7B04A', '#C8355A'], None, True),
 'CHPI': ('Chiripiña', ['#F0EBC4'], 'seeds', True),
 'PIDU': ('Pistacho Dubái', ['#A9BE72'], 'nuts', False),
 'QARE': ('Queso arequipeño', ['#F4E4C2'], 'cinnamon', True),
 'MANI': ('Maní', ['#D5A86B'], 'nuts', False),
 'AMLV': ('Amarena', ['#F0D3D7'], 'fruit', False),
 'CMLV': ('Chocomaní', ['#86573A'], 'nuts', False),
 'CCLV': ('Chocolate cacao', ['#553221'], None, False),
 'CHFB': ('Cheesecake de frutos del bosque', ['#F3E2E6', '#B9507C'], None, False),
 'MOIM': ('Morado imperial', ['#6B2D5C'], 'berry', True),
 'BOSN': ('Bosque nevado', ['#F1EEF2'], 'berry', False),
 'CAST': ('Choco castaña', ['#6B4330'], 'nuts', True),
 'VACA': ('Vainilla con cashú', ['#F6E7C1'], 'nuts', False),
 'CCAS': ('Chocolate con cashú', ['#5E3827'], 'nuts', False),
 'FRLV': ('Fresa', ['#F2A2B4'], 'fruit', False),
 'MARE': ('Misti arequipeño', ['#F2E0C0'], 'cinnamon', True),
 'CHMO': ('Chicha morada', ['#5B1F4B'], None, True),
 'MZMO': ('Maíz morado', ['#4A1A40'], None, True),
 'QACH': ('Queso acholado', ['#F1E2B8'], 'cinnamon', True),
 'AENC': ('Arequipeña encantada', ['#EAD2A8'], 'caramel', True),
 'MANG': ('Mango', ['#F7B538'], None, False),
}

# Textos tomados de las publicaciones de Nato Helados en Instagram y Facebook
NOTAS = {
 'FROZ': 'Leche condensada y marshmallow.',
 'PISC': 'Suave y refrescante, para los que aman lo diferente.',
 'FRUB': 'El arte de lo natural hecho helado.',
 'ARAN': 'Cremoso, intenso y hecho a mano.',
 'PANT': 'De temporada: la Navidad en bandeja.',
}

def base_de(desc):
    d = desc.upper()
    if 'L.VEGETAL' in d: return 'vegetal'
    if '(AGUA)' in d: return 'agua'
    return 'crema'

def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb['INVENTARIO']
    filas = [r for r in ws.iter_rows(min_row=6, min_col=2, max_col=7, values_only=True)
             if r[0] and r[1] and r[0] != 'Total' and isinstance(r[3], (int, float)) and r[3] > 0]
    filas.sort(key=lambda r: -r[3])
    top = {r[0] for r in filas[:8]}
    rank = {r[0]: i for i, r in enumerate(filas, 1)}
    out, faltan = [], []
    for cod, desc, prod, vent, stock, precio in filas:
        if cod not in SABORES:
            faltan.append(cod); continue
        nombre, colores, top_, peru = SABORES[cod]
        out.append({
            'id': cod, 'nombre': nombre, 'base': base_de(desc), 'precio': precio,
            'colores': colores, 'topping': top_, 'peruano': peru,
            'premium': precio >= 100, 'popular': cod in top,
            'disponible': (stock or 0) > 0, 'rank': rank[cod],
            'nota': NOTAS.get(cod),
        })
    out.sort(key=lambda p: unicodedata.normalize('NFD', p['nombre']).encode('ascii', 'ignore').lower())
    hoy = datetime.date.today().isoformat()
    js = ('// Generado por scripts/build_catalog.py el ' + hoy + ' desde la hoja INVENTARIO.\n'
          '// precio = S/ por bandeja; disponible = había stock al generar; rank = puesto en ventas (1 = el más pedido).\n'
          'window.CATALOGO = [\n' + ',\n'.join(' ' + json.dumps(p, ensure_ascii=False) for p in out) + '\n];\n')
    open('assets/catalogo.js', 'w', encoding='utf-8').write(js)
    print(len(out), 'sabores; sin mapear:', faltan)

if __name__ == '__main__':
    main(sys.argv[1])
