import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDelAlcance, idEscolar, faltaVinculable, enlaceDeRespaldo } from '../../src/lib/server/services/reglasPreceptoria.ts';

test('un curso asignado no abre históricos sin curso, otros cursos ni un alcance vacío', () => {
  assert.equal(dentroDelAlcance([2, 3], 2), true);
  assert.equal(dentroDelAlcance([2, 3], 4), false);
  assert.equal(dentroDelAlcance([2, 3], null), false);
  assert.equal(dentroDelAlcance([2, 3], undefined), false);
  assert.equal(dentroDelAlcance([], 2), false);
  assert.equal(dentroDelAlcance(null, null), true);
});

test('una identificación inválida no se transforma en un filtro más amplio', () => {
  for (const id of [null, '', '-1', '0', '1.2', '23x', '3e1', '9999999999999999999']) {
    assert.equal(idEscolar(id), null);
  }
  assert.equal(idEscolar('54'), 54);
});

test('la falta vinculada al pedido abarca cada estudiante, el mismo curso y una fecha compatible', () => {
  const falta = { cursoMoodleId: 2, fecha: '2026-12-10', alumnos: [{ alumnoMoodleId: 3 }, { alumnoMoodleId: 4 }] };
  assert.equal(faltaVinculable(falta, 2, [3, 4], '2026-12-11'), true);
  assert.equal(faltaVinculable(falta, 2, [4], '2026-12-10'), true);
  assert.equal(faltaVinculable(falta, 3, [3], '2026-12-11'), false);
  assert.equal(faltaVinculable(falta, 2, [3, 5], '2026-12-11'), false);
  assert.equal(faltaVinculable(falta, 2, [3], '2026-12-09'), false);
  assert.equal(faltaVinculable(null, 2, [3], '2026-12-11'), false);
});

test('los respaldos de reincorporación requieren HTTPS y omiten credenciales incrustadas', () => {
  assert.equal(enlaceDeRespaldo('https://ejemplo.test/resolucion'), true);
  for (const enlace of ['http://ejemplo.test', 'https://persona@ejemplo.test', 'javascript:void(0)', 'invalido', null]) {
    assert.equal(enlaceDeRespaldo(enlace), false);
  }
});
