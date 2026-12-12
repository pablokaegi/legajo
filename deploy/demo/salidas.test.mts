import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { avisoSalida, identificador, puedeAbrirSalida, admiteEntregas, cambioPermitido, fechaSalida, tokenValido } from '../../src/lib/salidas.ts';
import { tipoDocumento } from '../../src/lib/archivoSalida.ts';
import { hoyCordoba } from '../../src/routes/preceptor/fecha.ts';

test('los permisos de curso excluyen viajes históricos sin vincular y cursos ajenos', () => {
  assert.ok(puedeAbrirSalida(null, null));
  assert.ok(puedeAbrirSalida(null, 42));
  assert.ok(puedeAbrirSalida([42, 37], 37));
  assert.equal(puedeAbrirSalida([42], 37), false);
  assert.equal(puedeAbrirSalida([42], null), false);
  assert.equal(puedeAbrirSalida([], 42), false);
  for (const valor of [null, {}, '', '42a', '1e2', '1.2', '0', '-2', '2147483648']) assert.equal(identificador(valor), null);
  assert.equal(identificador('42'), 42);
});

test('la autorización vence al cerrar la salida o finalizar el día escolar de Córdoba', () => {
  const salida = { fecha: '2026-12-12', estado: 'aprobado', cursoMoodleId: 2 };
  const previo = hoyCordoba(new Date('2026-12-13T02:59:59Z'));
  const posterior = hoyCordoba(new Date('2026-12-13T03:00:00Z'));
  assert.ok(admiteEntregas(salida, previo));
  assert.ok(admiteEntregas({ ...salida, fecha: new Date('2026-12-12T00:00Z') }, previo));
  assert.equal(fechaSalida(new Date('2026-12-12T00:00Z')), '2026-12-12');
  assert.equal(admiteEntregas(salida, posterior), false);
  assert.equal(admiteEntregas({ ...salida, cursoMoodleId: null }, previo), false);
  for (const estado of ['borrador', 'realizado', 'cancelado']) {
    assert.equal(admiteEntregas({ ...salida, estado }, previo), false);
  }
});

test('no se reactivan enlaces de salidas cerradas o canceladas', () => {
  assert.ok(cambioPermitido('borrador', 'aprobado'));
  assert.ok(cambioPermitido('aprobado', 'realizado'));
  assert.ok(cambioPermitido('aprobado', 'cancelado'));
  assert.equal(cambioPermitido('realizado', 'aprobado'), false);
  assert.equal(cambioPermitido('cancelado', 'aprobado'), false);
  assert.equal(cambioPermitido('aprobado', 'borrador'), false);
});

test('el mensaje no incorpora datos escolares y el secreto queda fuera del pedido HTTP inicial', () => {
  const token = randomUUID();
  const aviso = avisoSalida('https://legajo.alere.example', token);
  const url = new URL(aviso.split('\n').at(-1)!);
  assert.ok(tokenValido(token));
  assert.equal(url.pathname, '/autorizar/entrega');
  assert.equal(url.hash, '#' + token);
  assert.equal(url.search, '');
  assert.equal(avisoSalida('https://legajo.alere.example', 'otro'), '');
  assert.doesNotMatch(aviso, /Juan|García|Museo|wa\.me|whatsapp\.com/);
});

test('los adjuntos deben coincidir con el tipo declarado', () => {
  const ejemplo = Buffer.from('%PDF-1.7\n%%EOF');
  assert.equal(tipoDocumento(ejemplo, 'pdf'), 'application/pdf');
  assert.equal(tipoDocumento(ejemplo, 'jpg'), null);
  assert.equal(tipoDocumento(Buffer.from('<html>prueba</html>'), 'png'), null);
  assert.equal(tipoDocumento(Buffer.from('incompleto'), 'pdf'), null);
  assert.equal(tipoDocumento(ejemplo, 'exe'), null);
});
