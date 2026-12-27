-- Base de datos de la web de Nato Helados (Cloudflare D1)
CREATE TABLE IF NOT EXISTS sabores (
  codigo TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('crema','agua','vegetal')),
  peruano INTEGER NOT NULL DEFAULT 0,
  descripcion TEXT NOT NULL DEFAULT '',
  precio INTEGER NOT NULL CHECK (precio > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  visible INTEGER NOT NULL DEFAULT 1,
  rank INTEGER NOT NULL DEFAULT 999,
  orden INTEGER NOT NULL DEFAULT 999,
  orden_peru INTEGER NOT NULL DEFAULT 999,
  color TEXT NOT NULL DEFAULT '#F6EAD3',
  motivos TEXT NOT NULL DEFAULT 'vainilla',
  foto TEXT,
  ingredientes TEXT,
  nutricion TEXT,
  actualizado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
INSERT OR IGNORE INTO ajustes (clave, valor) VALUES ('sabor_mes', 'PANT'), ('descuento_mayor', '20');
CREATE TABLE IF NOT EXISTS administradores (usuario TEXT PRIMARY KEY, sal TEXT NOT NULL, iteraciones INTEGER NOT NULL, verificador TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sesiones (token_hash TEXT PRIMARY KEY, usuario TEXT NOT NULL, vence INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS intentos (origen TEXT NOT NULL, momento INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_intentos ON intentos (origen, momento);
-- Libro de Reclamaciones. Las hojas no se borran: el reglamento pide conservarlas al menos 2 años.
CREATE TABLE IF NOT EXISTS reclamos (
  numero INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  acceso TEXT NOT NULL UNIQUE,
  fecha TEXT NOT NULL,
  vence TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('reclamo','queja')),
  nombre TEXT NOT NULL, domicilio TEXT NOT NULL,
  doc_tipo TEXT NOT NULL, doc_numero TEXT NOT NULL,
  telefono TEXT NOT NULL, correo TEXT NOT NULL,
  menor INTEGER NOT NULL DEFAULT 0,
  apoderado TEXT, apoderado_domicilio TEXT, apoderado_telefono TEXT, apoderado_correo TEXT,
  bien TEXT NOT NULL CHECK (bien IN ('producto','servicio')),
  monto TEXT, descripcion TEXT NOT NULL,
  detalle TEXT NOT NULL, pedido TEXT NOT NULL,
  respuesta TEXT, respuesta_fecha TEXT
);
