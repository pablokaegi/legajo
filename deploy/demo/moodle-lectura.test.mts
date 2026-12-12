// node --import tsx --test deploy/demo/moodle-lectura.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MoodleAdapterV1 } from '../../src/lib/server/moodle/adapter-v1.js';

const moodle = new MoodleAdapterV1('https://campus.example.invalid', 'ficticio', 'error');
const item = { id: 2, itemtype: 'mod', itemmodule: 'assign', iteminstance: 1, itemnumber: 0,
  itemname: 'Oral de Ciencias', grademin: 0, grademax: 10 };
const entrada = { courseid: 2, userid: 3, userfullname: 'Ada Ficticia' };

test('el pedido de matrícula indica solo usuarios activos', async t => {
  t.mock.method(globalThis, 'fetch', async (_url: string, req: RequestInit) => {
    const datos = new URLSearchParams(String(req.body));
    assert.equal(datos.get('wsfunction'), 'core_enrol_get_enrolled_users');
    assert.equal(datos.get('courseid'), '2');
    assert.equal(datos.get('options[0][name]'), 'onlyactive');
    assert.equal(datos.get('options[0][value]'), '1');
    return Response.json([]);
  });
  assert.deepEqual(await moodle.getEnrolledUsers(2), []);
});

for (const nota of [null, 0, 7.5, 10]) {
  test('distingue una calificación de un oral pendiente (' + nota + ')', async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json({
      usergrades: [{ ...entrada, gradeitems: [{ ...item, graderaw: nota }] }]
    }));
    const { gradeitems: [oral] } = await moodle.getGradeItems(2, 3);
    assert.equal(oral.iteminstance, 1);
    assert.equal(oral.itemnumber, 0);
    assert.equal(oral.graderaw, nota);
    assert.equal(oral.gradepercent, nota === null ? null : nota * 10);
  });
}

for (const [caso, filas] of Object.entries({
  ausente: [], otroCurso: [{ ...entrada, courseid: 7, gradeitems: [item] }],
  otroAlumno: [{ ...entrada, userid: 4, gradeitems: [item] }], sinItems: [entrada]
})) {
  test('rechaza un informe incorrecto (' + caso + ')', async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json({ usergrades: filas }));
    await assert.rejects(moodle.getGradeItems(2, 3), /estudiante y curso/);
  });
}
