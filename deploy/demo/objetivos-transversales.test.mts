import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sintetizarObjetivos } from '../../src/lib/server/services/objetivosTransversales.js';

function item(i: number, nota: number | null, obj = 'MAGNITUDES') {
  const cursoId = i % 2 === 1 ? 3 : 4;
  return {
    id: i, cursoId, curso: cursoId === 3 ? 'Matemática' : 'Geografía', nombre: 'Actividad ' + i,
    modulo: null, instancia: null, idnumber: 'ALERE-OBJ-' + obj + '-0' + i,
    fecha: 1_792_800_000 + 86400 * i, nota, minimo: 0, maximo: 2, escala: null
  };
}

test('las mediciones de Beto cruzan materias por objetivo en orden cronológico, sin incluir el oral', () => {
  const [comparar, justificar] = sintetizarObjetivos([
    item(4,1), item(3,1), item(2,1), item(1,0), item(6,2,'DATOS'), item(5,2,'DATOS'),
    { ...item(7,6.67), maximo:10, modulo:'assign', idnumber:'ORAL' }
  ]);
  assert.deepEqual(comparar.serie.map(e => e.nota),[0,1,1,1]);
  assert.equal(comparar.reiterado,true);
  assert.match(comparar.lectura, /4 actividades.*2 materias/);
  assert.equal(justificar.reiterado,false);
  assert.equal(justificar.serie.length,2);
});

test('Ada logra el objetivo y deja atrás la secuencia parcial', () => {
  const [o] = sintetizarObjetivos([item(1,1),item(2,1),item(3,2),item(4,2)]);
  assert.equal(o.reiterado,false);
  assert.equal(o.lectura, 'Logrado en las dos últimas');
});

test('no combina escalas, fechas ausentes, pendientes ni nombres sin código de objetivo', () => {
  assert.deepEqual(sintetizarObjetivos([
    item(1,null), { ...item(2,0), fecha:null }, { ...item(3,1), escala:'Regular' },
    { ...item(4,1), maximo:10 }, { ...item(5,1), idnumber:null }, item(6, 0.5)
  ]),[]);
});

test('dos calificaciones simultáneas no establecen una evolución', () => {
  const [o] = sintetizarObjetivos([item(1,0),{ ...item(2,1), fecha:item(1,0).fecha }]);
  assert.equal(o.reiterado,false);
  assert.equal(o.lectura,'Resultados simultáneos');
});

test('el orden de los ítems de una tanda anterior no determina una tendencia', () => {
  for (const notas of [[2,1],[1,2]]) {
    const tanda = [item(1,notas[0]), { ...item(2,notas[1]), fecha:item(1,0).fecha }];
    const [una] = sintetizarObjetivos([...tanda, item(3,1)]);
    assert.equal(una.reiterado,false);
    assert.equal(una.lectura,'Resultados simultáneos');
    const [dos] = sintetizarObjetivos([...tanda, item(3,1), item(4,1)]);
    assert.equal(dos.lectura,'2 actividades seguidas por reforzar en 2 materias');
  }
});
