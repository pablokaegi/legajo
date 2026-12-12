import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { comprobarBlitz, destinosBlitz, requiereBlitz } from './blitz-politica.mjs';

const { sitio, campus, usuarioDB, hostDB, base } = destinosBlitz;
const entorno = {
  LEGAJO_DEMO_ALOJADA: '1', LEGAJO_DEMO_PROVEEDOR: 'blitz-uppcoder',
  ORIGIN: sitio, DEMO_MOODLE_ORIGIN: campus, MOODLE_URL: campus, MOODLE_AULA_URL: campus,
  DATABASE_URL: `mysql://${usuarioDB}:ficticia%3F%40@${hostDB}:3306/${base}`
};

test('acepta los orígenes fijados y la contraseña codificada en la URL de la demo', () => {
  assert.equal(comprobarBlitz(entorno), base);
  assert.equal(comprobarBlitz({ ...entorno, MOODLE_URL: campus + '/' }), base);
});

for (const [caso, cambio] of Object.entries({
  'marca de demo desactivada': { LEGAJO_DEMO_ALOJADA: '0' },
  'proveedor omitido': { LEGAJO_DEMO_PROVEEDOR: '' },
  'otro sitio de Legajo': { ORIGIN: 'https://otra.alere.prod.page' },
  'otro Moodle': { MOODLE_URL: 'https://otro.apps-2.websson.cloud' },
  'cambio de plataforma en Aula': { MOODLE_AULA_URL: 'https://campus.pds.edu.ar' },
  'otro servicio de MariaDB': { DATABASE_URL: entorno.DATABASE_URL.replace('@' + hostDB, '@db-otra') },
  'otro usuario': { DATABASE_URL: entorno.DATABASE_URL.replace('//' + usuarioDB, '//otra_cuenta') },
  'otra base': { DATABASE_URL: entorno.DATABASE_URL + '_otra' },
  'consulta de codificación': { DATABASE_URL: entorno.DATABASE_URL + '?charset=utf8mb4' },
  'consulta vacía': { DATABASE_URL: entorno.DATABASE_URL + '?' }
})) {
  test('rechaza ' + caso, () => assert.throws(() => comprobarBlitz({ ...entorno, ...cambio })));
}

test('la marca de la imagen exige validar Blitz aunque se borren las variables del proveedor', t => {
  t.mock.method(fs, 'existsSync', ruta => ruta === '/etc/alere-demo-blitz');
  assert.equal(requiereBlitz({}), true);
  assert.throws(() => comprobarBlitz({ ...entorno, LEGAJO_DEMO_PROVEEDOR: undefined }));
});

test('Compose conserva el camino de Oracle y permite seleccionar Blitz explícitamente fuera de su imagen', t => {
  t.mock.method(fs, 'existsSync', () => false);
  assert.equal(requiereBlitz({ LEGAJO_DEMO_ALOJADA: '1' }), false);
  assert.equal(requiereBlitz(entorno), true);
});
