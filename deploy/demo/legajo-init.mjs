import { randomInt } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { comprobarBlitz, requiereBlitz } from './blitz-politica.mjs';

const curso = Number(process.env.MOODLE_AULA_CURSO_ID);
if (process.env.LEGAJO_DEMO_ALOJADA !== '1' || !Number.isSafeInteger(curso) || curso < 2) {
  throw new Error('La inicialización requiere la base legajo_demo y el curso ficticio de Alere.');
}
let baseEsperada = 'legajo_demo';
if (requiereBlitz(process.env)) {
  baseEsperada = comprobarBlitz(process.env);
} else {
  const db = URL.parse(process.env.DATABASE_URL ?? '');
  if (!db || db.protocol !== 'mysql:' || db.hostname !== 'db' || db.port !== '3306' ||
      db.pathname !== '/legajo_demo' || db.username !== 'legajo_demo' || db.search || db.hash)
    throw new Error('La inicialización requiere la base legajo_demo en el servicio db.');
}

const personas = [
  { email: 'admin@alere.example', nombre: 'Administración Alere', rol: 'admin' },
  { email: 'docente@alere.example', nombre: 'Docente de Ciencias', rol: 'docente' },
  { email: 'gabinete@alere.example', nombre: 'Gabinete de Ciencias', rol: 'gabinete' }
];
const archivo = '/var/legajo-demo/accesos-legajo.json';
const db = await mysql.createConnection(process.env.DATABASE_URL);
try {
  const [[control]] = await db.query("SELECT DATABASE() AS nombre, GET_LOCK('alere_demo_migracion', 180) AS bloqueo");
  if (control.nombre !== baseEsperada || Number(control.bloqueo) !== 1) throw new Error('No se pudo reservar la base de la demo.');
  execFileSync(process.execPath, ['scripts/migrate.mjs'], { stdio: 'inherit' });
  // Probar la estructura sin leer ninguna fila antes de activar la compilación.
  await db.query('SELECT curso_moodle_id FROM actas LIMIT 0');
  await db.query('SELECT tipo, division_id, criterio, tamano, hasta, finalizado, grupo_id, semilla, padron_json FROM agrupamiento_sesiones LIMIT 0');
  await db.query('SELECT grupo_id, alumno_moodle_id, token_hash, vence_at, creado_at, respuesta, comentario, respondido_at FROM agrupamiento_encuestas LIMIT 0');
  await db.query('SELECT m.curso_moodle_id, d.curso_base_id FROM divisiones_aula d JOIN materias_division m ON d.id=m.division_id LIMIT 0');
  await db.query('SELECT grupo_id, equipo, revision, contenido, nombre, lider, referente, desde, hasta, actualizado_por, actualizado FROM scrum_equipos LIMIT 0');
  await db.query('SELECT curso_moodle_id FROM salidas LIMIT 0');
  await db.query('SELECT curso_moodle_id, resolucion, autorizado_por FROM reincorporaciones LIMIT 0');
  await db.query('SELECT amonestacion_id, parte, registrado_por, folio, huella, creado FROM firmas_libro LIMIT 0');
  await db.query('SELECT clase_id, celular, llegada_tarde, trabajo_aulico FROM observaciones LIMIT 0');
  await db.query('SELECT clave, curso_moodle_id, usuario_id, anio, etapa, tipo, nucleo, fecha, item_id, revision FROM nucleos_aula LIMIT 0');
  await db.query('SELECT nucleo_id, alumno_id, inicial, r1, r2, coloquio, febrero, ausente, referencia, enviada, intento, actualizado FROM notas_nucleo LIMIT 0');
  await db.query('SELECT usuario_id, curso_moodle_id, fecha, bloque, activos, revision, actualizado FROM clases_aula LIMIT 0');
  await db.query('SELECT usuario_id, curso_moodle_id, anio, desde, hasta, peso, items, puntuales, revision FROM criterios_aula LIMIT 0');

  let cuentas;
  try {
    cuentas = JSON.parse(await readFile(archivo, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const [existentes] = await db.query('SELECT id FROM usuarios WHERE email IN (?)', [personas.map((p) => p.email)]);
    if (existentes.length) throw new Error('Recuperá el volumen de accesos de esta demo antes de reinicializar.');
    cuentas = personas.map(({ email }) => ({ email, pin: String(randomInt(10000000, 100000000)) }));
    await writeFile(archivo + '.nuevo', JSON.stringify(cuentas, null, 2), { mode: 0o600 });
    await rename(archivo + '.nuevo', archivo);
  }
  await db.beginTransaction();
  for (const persona of personas) {
    const registro = cuentas.find((c) => c.email === persona.email);
    if (!registro || !/^\d{8}$/.test(registro.pin)) throw new Error('Revisá el archivo privado de accesos de Legajo.');
    const [encontradas] = await db.execute('SELECT id FROM usuarios WHERE email = ? FOR UPDATE', [persona.email]);
    if (encontradas.length) continue;
    const [alta] = await db.execute('INSERT INTO usuarios (nombre, email, pin_hash) VALUES (?, ?, ?)',
      [persona.nombre, persona.email, await bcrypt.hash(registro.pin, 12)]);
    const scope = persona.rol === 'admin' ? null : 'curso:' + curso;
    await db.execute('INSERT INTO roles (usuario_id, rol, scope) VALUES (?, ?, ?)', [alta.insertId, persona.rol, scope]);
  }
  await db.commit();
  console.log('Base de Alere y cuentas de demostración listas.');
} catch (error) {
  await db.rollback();
  throw error;
} finally {
  await db.end();
}
