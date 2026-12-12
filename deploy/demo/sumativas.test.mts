// node --import tsx --test deploy/demo/sumativas.test.mts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MoodleAdapterV1 } from '../../src/lib/server/moodle/adapter-v1.js';
import { consultarSumativas } from '../../src/lib/server/services/sumativasDatos.js';

const moodle = new MoodleAdapterV1('https://campus.example.invalid', 'ficticio', 'error');
const oral = { id: 6, itemname: 'Oral de Ciencias · Caudales', itemtype: 'mod', itemmodule: 'assign',
  grademin: 0, grademax: 10, graderaw: 7, feedback: 'Comentario privado' };
const informe = (userid: number, gradeitems: unknown[], courseid = 2) =>
  ({ userid, courseid, userfullname: 'Nombre de prueba', gradeitems });
const usuario = (req: RequestInit) => Number(new URLSearchParams(String(req.body)).get('userid'));

test('un solo pedido para la matrícula completa, sin mezclar otros cursos o usuarios', async t => {
  const solicitudes: number[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, req: RequestInit) => {
    solicitudes.push(usuario(req));
    const examen = { ...oral, id: 8, itemtype: 'manual', itemname: ' Examen ', grademin: 2, grademax: 9,
      graderaw: 6, gradeformatted: '6,00', gradepercent: 57 };
    return Response.json({ usergrades: [
      informe(3, [{ ...oral, graderaw: 0 }, examen, oral]),
      informe(4, [oral, { ...examen, graderaw: null }]),
      informe(5, []),
      informe(3, [{ ...oral, id: 10 }], 87),
      informe(88, [{ ...oral, id: 99 }])
    ] });
  });
  assert.deepEqual(await consultarSumativas(2, [3, 4, 3, 5], moodle, true), {
    items: [{ id: 8, nombre: 'Examen' }, { id: 6, nombre: oral.itemname }],
    porAlumno: { 3: { 6: 0, 8: 4 / 7 * 10 }, 4: { 6: 7 }, 5: {} },
    sinLectura: []
  });
  assert.deepEqual(solicitudes, [0]);
});

test('omite totales, objetivos, escalas, pendientes, ocultas, excluidas y rangos inválidos', async t => {
  const descartadas = [
    { itemtype: 'category' }, { itemtype: 'course' }, { itemname: ' ' }, { itemname: null },
    { idnumber: ' ALERE-OBJ-MAGNITUDES-01 ' }, { idnumber: 'alere-obj-datos-02' },
    { idnumber: 'ALERE-CUESTIONARIO-CAUDALES-V1', itemmodule: 'quiz', grademax: 0, graderaw: null },
    { outcomeid: 9 }, { scaleid: 1 }, { gradeishidden: true }, { gradehiddenbydate: true },
    { gradeneedsupdate: true }, { status: 'excluded' }, { status: 'dropped' }, { status: 'novalue' },
    { graderaw: null }, { graderaw: undefined }, { graderaw: '9' }, { graderaw: 11 },
    { graderaw: -1 }, { grademin: 10, graderaw: 10 }, { grademin: null }, { grademax: '10' }
  ].map((cambio, i) => ({ ...oral, id: 100 + i, ...cambio }));
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    usergrades: [informe(3, [...descartadas, { ...oral, graderaw: 10 }])]
  }));
  assert.deepEqual(await consultarSumativas(2, [3], moodle), {
    items: [{ id: 6, nombre: oral.itemname }], porAlumno: { 3: { 6: 10 } }, sinLectura: []
  });
});

test('un lote parcial reintenta solo los informes faltantes o ambiguos y distingue fallos de pendientes', async t => {
  const solicitudes: number[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, req: RequestInit) => {
    const id = usuario(req);
    solicitudes.push(id);
    if (id === 0) return Response.json({ usergrades: [
      informe(3, [oral]), informe(4, [oral]), informe(4, []), informe(5, [oral], 8)
    ] });
    return Response.json({ usergrades: id === 4 ? [informe(4, [])] : [informe(7, [oral])] });
  });
  const resultado = await consultarSumativas(2, [3, 4, 5], moodle, true);
  assert.deepEqual(solicitudes, [0, 4, 5]);
  assert.deepEqual(resultado.porAlumno, { 3: { 6: 7 }, 4: {} });
  assert.deepEqual(resultado.sinLectura, [5]);
});

for (const completo of [false, true]) {
  test(completo ? 'si el lote falla, limita la concurrencia individual' : 'una selección nunca pide el curso entero', async t => {
    const solicitudes: number[] = [];
    let simultaneas = 0;
    let pico = 0;
    t.mock.method(globalThis, 'fetch', async (_url: string, req: RequestInit) => {
      const id = usuario(req);
      solicitudes.push(id);
      if (!id) return Response.json({ exception: 'test', errorcode: 'nopermissions', message: 'Solo individual' });
      pico = Math.max(++simultaneas, pico);
      await new Promise(resolve => setTimeout(resolve, 5));
      simultaneas--;
      return Response.json({ usergrades: [informe(id, [oral])] });
    });
    const ids = [3, 4, 5, 6, 7, 8, 9, 10, 11];
    const resultado = await consultarSumativas(2, ids, moodle, completo);
    assert.deepEqual(solicitudes, completo ? [0, ...ids] : ids);
    assert.ok(pico <= 4);
    assert.deepEqual(resultado.sinLectura, []);
    assert.equal(Object.keys(resultado.porAlumno).length, ids.length);
  });
}

test('la matrícula vacía o un ID inválido nunca disparan una consulta global', async t => {
  const llamada = t.mock.method(globalThis, 'fetch', async () => Response.json({ usergrades: [] }));
  assert.deepEqual(await consultarSumativas(2, [], moodle, true), { items: [], porAlumno: {}, sinLectura: [] });
  await assert.rejects(consultarSumativas(2, [0], moodle, true), /inválido/);
  await assert.rejects(moodle.getGradeItems(2, 0), /inválido/);
  assert.equal(llamada.mock.callCount(), 0);
});
