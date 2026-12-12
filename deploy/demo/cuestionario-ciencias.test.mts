// node --import tsx --test deploy/demo/cuestionario-ciencias.test.mts
import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { leerCuestionarioCiencias } from '../../src/lib/server/moodle/cuestionario-ciencias.js';

const entorno = {
  MOODLE_AULA_HABILITADO: '1', MOODLE_AULA_URL: 'http://localhost',
  MOODLE_AULA_CURSO_ID: '2', MOODLE_AULA_QUIZ_TOKEN: 'ficticio'
};
const intento = {
  id: 41, userid: 3, quiz: 1, attempt: 1, preview: 0, state: 'finished',
  timestart: 1_800_000_000, timefinish: 1_800_000_300, sumgrades: 2,
  gradeitemmarks: [
    { name: 'Reconoce una comparación justa', grade: 0, maxgrade: 1 },
    { name: 'Calcula caudales', grade: 1, maxgrade: 1 },
    { name: 'Compara caudales', grade: 1, maxgrade: 1 }
  ]
};

function campus(t: TestContext, intentosAda: unknown[], configuracion: Record<string, unknown> = {}) {
  const consultas: URLSearchParams[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, req: RequestInit) => {
    const datos = new URLSearchParams(String(req.body));
    consultas.push(datos);
    switch (datos.get('wsfunction')) {
      case 'mod_quiz_get_quizzes_by_courses':
        return Response.json({ warnings: [], quizzes: [{
          id: 1, course: 2, coursemodule: 7, name: 'Ciencias', sumgrades: 3, ...configuracion
        }] });
      case 'core_enrol_get_enrolled_users':
        return Response.json([
          { id: 3, fullname: 'Ada Ficticia', roles: [{ shortname: 'student' }] },
          { id: 4, fullname: 'Beto Ficticio', roles: [{ shortname: 'student' }] },
          { id: 5, fullname: 'Docente', roles: [{ shortname: 'editingteacher' }] }
        ]);
      case 'mod_quiz_get_user_quiz_attempts':
        return Response.json({ warnings: [], attempts: datos.get('userid') === '3' ? intentosAda : [] });
      default:
        throw new Error('Función REST imprevista');
    }
  });
  return consultas;
}

test('consulta la matrícula activa y sólo los intentos de alumnos, ordena objetivos por nombre', async t => {
  const consultas = campus(t, [intento], { attempts: 1 });
  const { estudiantes, limiteIntentos } = await leerCuestionarioCiencias(entorno, 1);
  assert.equal(limiteIntentos, 1);
  assert.deepEqual(estudiantes.map(e => e.id), [3, 4]);
  const padron = consultas.find(c => c.get('wsfunction') === 'core_enrol_get_enrolled_users')!;
  assert.equal(padron.get('courseid'), '2');
  assert.equal(padron.get('options[0][name]'), 'onlyactive');
  assert.equal(padron.get('options[0][value]'), '1');
  const casos = consultas.filter(c => c.get('wsfunction') === 'mod_quiz_get_user_quiz_attempts');
  assert.deepEqual(casos.map(c => c.get('userid')), ['3', '4']);
  assert.ok(casos.every(c => c.get('quizid') === '1' && c.get('includepreviews') === '0' && c.get('status') === 'all'));
  assert.deepEqual(estudiantes[0].intentos, [{
    id: 41, numero: 1, fecha: intento.timefinish, duracionSegundos: 300, estado: 'Finalizado', puntajes: [1, 1, 0]
  }]);
  assert.equal(estudiantes[1].errorLectura, false);
  assert.deepEqual(estudiantes[1].intentos, []);
});

test('distingue intentos ilimitados, pendientes de corrección y en curso', async t => {
  campus(t, [
    { ...intento, id: 42, attempt: 2, sumgrades: null },
    { ...intento, id: 43, attempt: 3, state: 'inprogress' },
    intento
  ], { attempts: 0 });
  const { estudiantes, limiteIntentos } = await leerCuestionarioCiencias(entorno, 1);
  assert.equal(limiteIntentos, 0);
  assert.deepEqual(estudiantes[0].intentos.map(i => [i.numero, i.estado, i.puntajes, i.duracionSegundos]), [
    [3, 'En curso', null, null], [2, 'Pendiente de corrección', null, 300], [1, 'Finalizado', [1, 1, 0], 300]
  ]);
});

test('tiempos ausentes, nulos, invertidos o inválidos no generan duración ni borran los logros', async t => {
  const tiempos = [
    { timestart: undefined }, { timefinish: undefined }, { timestart: null }, { timestart: 0 },
    { timestart: intento.timefinish }, { timestart: intento.timefinish + 1 },
    { timestart: -1 }, { timestart: 0.5 }, { timefinish: 9e15 }
  ];
  campus(t, tiempos.map((par, i) => ({ ...intento, id: i + 1, attempt: i + 1, ...par })));
  const { estudiantes, limiteIntentos } = await leerCuestionarioCiencias(entorno, 1);
  assert.equal(limiteIntentos, null);
  assert.equal(estudiantes[0].intentos.length, tiempos.length);
  for (const dato of estudiantes[0].intentos) {
    assert.equal(dato.duracionSegundos, null);
    assert.deepEqual(dato.puntajes, [1, 1, 0]);
  }
  assert.equal(estudiantes[0].intentos[0].fecha, null);
});

test('conserva el objetivo sin calificar y omite los subtotales con una escala distinta', async t => {
  const [primero, ...otros] = intento.gradeitemmarks;
  campus(t, [
    { ...intento, gradeitemmarks: [{ ...primero, grade: null }, ...otros] },
    { ...intento, id: 42, attempt: 2, gradeitemmarks: [{ ...primero, maxgrade: 2 }, ...otros] }
  ]);
  const { estudiantes } = await leerCuestionarioCiencias(entorno, 1);
  assert.deepEqual(estudiantes[0].intentos.map(i => i.puntajes), [null, [1, 1, null]]);
});

for (const [caso, registros] of Object.entries({
  ajeno: [{ ...intento, userid: 4 }], duplicado: [intento, intento],
  otroCuestionario: [{ ...intento, quiz: 2 }], vistaPrevia: [{ ...intento, preview: 1 }]
})) {
  test('aísla el error de lectura sin mezclar resultados de alumnos · ' + caso, async t => {
    campus(t, registros);
    const { estudiantes } = await leerCuestionarioCiencias(entorno, 1);
    assert.deepEqual(estudiantes.map(e => [e.errorLectura, e.intentos]), [[true, []], [false, []]]);
  });
}
