import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gruposActuales,padronValido,promediar,validarPeriodo} from '../../src/lib/server/agrupamientos/periodo.ts';

test('período de bancos con último día incluido, sin admitir fechas inexistentes o vencidas',()=>{
  const hoy='2026-12-12';
  assert.ok(validarPeriodo(hoy,hoy,hoy));
  assert.ok(validarPeriodo('2026-12-31','2027-01-30',hoy));
  assert.ok(!validarPeriodo('2026-12-10','2026-12-11',hoy));
  assert.ok(!validarPeriodo('2026-12-15','2026-12-14',hoy));
  assert.ok(!validarPeriodo('2026-12-01','2027-02-29',hoy));
  assert.ok(!validarPeriodo('2026-12-01','',hoy));
});

test('la vista de resultados respeta las bajas, la numeración y los nombres de Moodle',()=>{
  const activos=[{id:2,nombre:'Sol'},{id:3,nombre:'Nico'}];
  const raw='[[{"id":1,"nombre":"Anterior"}],[{"id":2,"nombre":"Viejo","puntos":5},{"id":3}]]';
  assert.deepEqual(gruposActuales(raw,activos),[[],activos]);
  assert.deepEqual(gruposActuales('dato incompleto',activos),[]);
  assert.ok(padronValido(activos));
  assert.ok(!padronValido([...activos,activos[0]]));
  assert.ok(!padronValido([activos[0]]));
});

test('el promedio para armar equipos diferencia el cero de una nota ausente',()=>{
  assert.deepEqual(promediar([[2,[0,8,7,undefined]],[3,[null]],[4,[9,NaN,11,-1]]]),{2:5,4:9});
});
