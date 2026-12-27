// Crea o cambia la clave del panel. No guarda la clave: imprime el SQL con su verificador.
// Uso: CLAVE='...' node scripts/clave-admin.mjs admin > /tmp/clave.sql
//      npx wrangler d1 execute natohelados --remote --file /tmp/clave.sql
import { pbkdf2Sync, randomBytes, createHash } from 'node:crypto';
const usuario = (process.argv[2] || 'admin').toLowerCase(), clave = process.env.CLAVE;
if (!clave || clave.length < 10 || !/^[a-z0-9._-]+$/.test(usuario)) { console.error('Define CLAVE con 10 caracteres o más.'); process.exit(1); }
const sal = randomBytes(16), it = 600000, derivada = pbkdf2Sync(clave, sal, it, 32, 'sha256').toString('hex');
console.log(`INSERT OR REPLACE INTO administradores (usuario, sal, iteraciones, verificador) VALUES ('${usuario}', '${sal.toString('hex')}', ${it}, '${createHash('sha256').update(derivada).digest('hex')}');`);
