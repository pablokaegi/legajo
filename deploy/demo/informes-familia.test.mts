import test from 'node:test';
import assert from 'node:assert/strict';
import { indicadoresClase, origenObservacion, fechaFamilia, mensajeAcompanamiento, mensajeClase, paraFamilia } from '../../src/lib/informes/familia.ts';
import { requiereCircuitoInstitucional } from '../../src/lib/informes/proteccion.ts';
import { fechaDeClaseValida, hoyDeClase } from '../../src/lib/informes/fecha.ts';

const clase = {
  alumnoNombre: 'Juan Pérez', alumnoMoodleId: 4, cursoNombre: 'Ciencias', cursoMoodleId: 2,
  fecha: '2026-12-10', usuarioId: 42, observacionTexto: 'Nota privada sobre María',
  tareaCompleta: false, participacion: 4, actitud: 3, trabajoAulico: 5, celular: 0, llegadaTarde: false, claseId: 83
};
const registro = {
  fecha: '2026-12-09', descripcion: 'Se practicó con apoyos visuales.', acuerdos: 'Comparar dos medidas.',
  visibleFamilia: true, autorId: 23, tipo: 'observacion_aula', casoId: 12
};

test('clase sin selección ni síntesis no arma un mensaje y un dato ausente no se califica', () => {
  assert.equal(mensajeClase(clase, [], '  '), '');
  assert.equal(mensajeClase({ ...clase, tareaCompleta: null }, ['tareaCompleta'], ''), '');
  assert.equal(fechaFamilia('2026-12-10'), '10/12/2026');
});

test('una observación usa la fecha de Córdoba y rechaza días futuros o inexistentes', () => {
  const instante = new Date('2026-12-13T02:10:00Z');
  assert.equal(hoyDeClase(instante), '2026-12-12');
  assert.equal(fechaDeClaseValida('2026-12-12', instante), true);
  assert.equal(fechaDeClaseValida('2026-12-13', instante), false);
  assert.equal(fechaDeClaseValida('2026-02-29', instante), false);
});

test('clase individual excluye la nota interna, el autor y los indicadores sin seleccionar', () => {
  const otro = { ...clase, alumnoMoodleId: 8, cursoNombre: 'Historia', actitud: 5 };
  const informe = mensajeClase(clase, ['tareaCompleta', 'participacion'], '  Revisar una tabla. ');
  assert.equal(informe, 'Informe de clase · 10/12/2026\nJuan Pérez · Ciencias\n\nTarea pendiente de completar.\nParticipación · 4/5\nRevisar una tabla.');
  assert.doesNotMatch(informe, /Conducta|Trabajo áulico|celular|tarde|privada|María|42|Historia|https:/);
  assert.match(mensajeClase(otro, ['actitud'], ''), /Historia\n\nConducta · 5\/5$/);
});

test('historial distingue la planilla sin inventar indicadores para observaciones históricas', () => {
  assert.equal(origenObservacion(clase), 'Planilla de clase');
  assert.equal(origenObservacion({ claseId: null }), 'Observación puntual');
  assert.equal(origenObservacion({}), 'Observación puntual');
  assert.deepEqual(indicadoresClase({ tareaCompleta: null, actitud: 4, participacion: null }),
    [{ campo: 'actitud', texto: 'Conducta · 4/5' }]);
});

test('WhatsApp requiere selección explícita, conserva cero y distingue un "no" de un dato ausente', () => {
  assert.equal(mensajeClase(clase, ['trabajoAulico', 'celular', 'llegadaTarde'], ''),
    'Informe de clase · 10/12/2026\nJuan Pérez · Ciencias\n\nTrabajo áulico · 5/5\nUso del celular · 0 advertencias\nLlegada tarde · No');
  assert.equal(mensajeClase({ ...clase, celular: 1, llegadaTarde: true }, ['celular'], ''),
    'Informe de clase · 10/12/2026\nJuan Pérez · Ciencias\n\nUso del celular · 1 advertencia');
  const sinDatos = { ...clase, trabajoAulico: null, celular: null, llegadaTarde: null };
  assert.equal(mensajeClase(sinDatos, ['trabajoAulico', 'celular', 'llegadaTarde'], ''), '');
});

test('gabinete solo devuelve fecha, descripción y acuerdos específicamente habilitados', () => {
  const visible = paraFamilia([registro, { ...registro, visibleFamilia: false, descripcion: 'Privado' }], false);
  assert.deepEqual(visible, [{ fecha: registro.fecha, descripcion: registro.descripcion, acuerdos: registro.acuerdos }]);
  assert.deepEqual(paraFamilia([registro], true), []);
});

test('el informe del gabinete admite una síntesis independiente sin exponer registros', () => {
  assert.equal(mensajeAcompanamiento('Juan Pérez', [], ''), '');
  assert.equal(mensajeAcompanamiento('Juan Pérez', [], ' Acordemos una reunión. '),
    'Informe de acompañamiento · Juan Pérez\n\nAcordemos una reunión.');
  assert.equal(mensajeAcompanamiento('Juan Pérez', [registro], ''),
    'Informe de acompañamiento · Juan Pérez\n\n09/12/2026\nSe practicó con apoyos visuales.\nAcuerdos · Comparar dos medidas.');
});

test('en acoso, violencia, urgencia o categorías dañadas se prioriza el circuito institucional', () => {
  for (const id of ['hostigamiento', 'ciberacoso', 'violencia_verbal', 'violencia_fisica', 'autolesiones', 'vulneracion_derechos']) {
    assert.equal(requiereCircuitoInstitucional(JSON.stringify(['normas', id])), true);
  }
  for (const raw of ['{', 'null', '["categoria_desconocida"]', '[false]']) {
    assert.equal(requiereCircuitoInstitucional(raw), true);
  }
  for (const raw of [null, '[]', '["bajo_rendimiento"]']) assert.equal(requiereCircuitoInstitucional(raw), false);
});
