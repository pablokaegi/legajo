// node --import tsx --test deploy/demo/trayectoria.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultarTrayectoria } from '../../src/lib/server/services/trayectoriaDatos.js';
import { normalizarItemCalificacion } from '../../src/lib/server/moodle/grade-items.js';
import type { MoodleGradeItem } from '../../src/lib/server/moodle/types.js';

type Fuentes = Parameters<typeof consultarTrayectoria>[2];
const ada = { id: 3, fullname: 'Ada Ficticia', email: 'privado@example.invalid' };
const beto = { id: 4, fullname: 'Beto Ficticio' };
const curso = (id: number) => ({ id, fullname: 'Curso ' + id, displayname: '', visible: 1 });
const oral: MoodleGradeItem = {
  id: 10, itemname: 'Oral de Ciencias', itemtype: 'mod', itemmodule: 'assign', iteminstance: 1,
  idnumber: 'CAUDALES', grademin: 0, grademax: 10, graderaw: 8.33, gradepercent: 83.3, gradeformatted: '8,33',
  gradeishidden: false, gradedategraded: 1_800_000_000, feedback: 'Devolución privada'
};
function fuentes(cambios: Partial<Fuentes> = {}): Fuentes {
  return {
    esGabineteOAdmin: async () => true,
    puedeVerEvidenciasDeGabinete: async (_u,c) => c !== 9,
    listarCursos: async () => [curso(2), curso(3)],
    listarAlumnosDeCurso: async id => id === 2 ? [beto, ada] : [ada],
    getGradeItems: async (curso, userid) => ({ userid, gradeitems: curso === 2 ? [oral] : [{
      ...oral, id: 11, itemtype: 'manual', itemname: 'Gráfico', itemmodule: null, iteminstance: null,
      grademax: 100, graderaw: 77, gradedategraded: 1_800_012_000
    }] }),
    ...cambios
  };
}

test('ordena entre materias por fecha real y conserva las escalas e identificadores de Moodle', async () => {
  const salida = await consultarTrayectoria(5, null, fuentes());
  assert.deepEqual(salida.alumno, { id: 3, nombre: 'Ada Ficticia' });
  assert.equal(salida.alumnos.length, 2);
  assert.deepEqual(salida.evaluaciones.map(e => [e.cursoId, e.id, e.nota, e.maximo, e.instancia, e.idnumber]), [
    [3, 11, 77, 100, null, 'CAUDALES'], [2, 10, 8.33, 10, 1, 'CAUDALES']
  ]);
  assert.doesNotMatch(JSON.stringify(salida), /feedback|privad|email|promedio|pronóstico/i);
});

test('el adaptador preserva los metadatos de Moodle y descarta fechas inválidas', () => {
  const item = normalizarItemCalificacion({
    ...oral, idnumber: ' CAUDALES ', gradeishidden: true, gradehiddenbydate: true,
    gradeneedsupdate: true, scaleid: 2
  });
  assert.equal(item.gradedategraded, oral.gradedategraded);
  assert.equal(item.iteminstance, 1);
  assert.equal(item.idnumber, 'CAUDALES');
  assert.equal(item.scaleid, 2);
  assert.equal(item.gradepercent, null);
  assert.equal(item.gradeishidden, true);
  assert.equal(item.gradehiddenbydate, true);
  assert.equal(item.gradeneedsupdate, true);
  for (const fecha of [0, -1, Number.MAX_SAFE_INTEGER, null, undefined]) {
    assert.equal(normalizarItemCalificacion({ ...oral, gradedategraded: fecha }).gradedategraded, null);
  }
});

test('sin rol o ante una selección inválida no se consultan cursos ni notas', async () => {
  let lecturas = 0;
  const listarCursos = async () => { lecturas++; return []; };
  await assert.rejects(consultarTrayectoria(2, 3, fuentes({ esGabineteOAdmin: async () => false, listarCursos })), {status:403});
  await assert.rejects(consultarTrayectoria(0, 3, fuentes({ listarCursos })), {status:403});
  await assert.rejects(consultarTrayectoria(2, -1, fuentes({ listarCursos })), {status:400});
  assert.equal(lecturas, 0);
});

test('cada padrón debe estar autorizado y las notas se piden solo para el alumno con matrícula activa', async () => {
  const padrones: number[] = [], notas: number[][] = [];
  const api = fuentes({
    listarCursos: async () => [curso(1), curso(2), curso(2), curso(3), { ...curso(4), visible: 0 }, curso(9)],
    listarAlumnosDeCurso: async id => { padrones.push(id); return id === 2 ? [beto, ada] : [ada]; },
    getGradeItems: async (id, userid) => { notas.push([id, userid]); return { userid, gradeitems: [] }; }
  });
  const salida = await consultarTrayectoria(5, 4, api);
  assert.deepEqual(padrones, [2, 3]);
  assert.deepEqual(notas, [[2, 4]]);
  assert.deepEqual(salida.materias, [{ id: 2, nombre: 'Curso 2', errorLectura: false }]);
  await assert.rejects(consultarTrayectoria(5, 17, api), { status: 403 });
  assert.equal(notas.length, 1);
});

test('distingue cero, escala textual, ausencia de fecha, actualización pendiente y falta de nota', async () => {
  const gradeitems = [
    { ...oral, graderaw: 0 },
    { ...oral, id: 11, graderaw: 3, grademin: 1, grademax: 3, scaleid: 2, gradeformatted: 'Logrado' },
    { ...oral, id: 12, gradedategraded: 0 },
    { ...oral, id: 13, gradeneedsupdate: true },
    { ...oral, id: 14, graderaw: null }
  ];
  const { evaluaciones } = await consultarTrayectoria(5, 4, fuentes({
    getGradeItems: async (_curso,userid) => ({ userid, gradeitems })
  }));
  assert.deepEqual(evaluaciones.map(e => [e.nota, e.escala, e.fecha]), [
    [0,null,1_800_000_000], [3,'Logrado',1_800_000_000], [8.33,null,null], [null,null,null], [null,null,null]
  ]);
});

test('excluye totales, duplicados, ítems ocultos y prácticas sin escala calificable', async () => {
  const gradeitems = [
    oral, oral, { ...oral, id: 11, itemtype: 'course' }, { ...oral, id: 12, itemtype: 'category' },
    { ...oral, id: 13, gradeishidden: true }, { ...oral, id: 14, gradehiddenbydate: true },
    { ...oral, id: 15, itemmodule: 'quiz', grademax: 0 }
  ].map(normalizarItemCalificacion);
  const { evaluaciones } = await consultarTrayectoria(5, 4, fuentes({
    getGradeItems: async (_curso,userid) => ({ userid, gradeitems })
  }));
  assert.deepEqual(evaluaciones.map(e => e.id), [10]);
});

test('las fuentes parciales no inventan ceros ni revelan informes de otro alumno', async () => {
  const falla = async (): Promise<never> => { throw new Error('Detalle privado'); };
  const api = fuentes({
    listarCursos: async () => [curso(2),curso(3),curso(4),curso(5)],
    listarAlumnosDeCurso: async id => id === 5 ? falla() : [ada],
    getGradeItems: async id => id === 3 ? falla() : { userid: id === 4 ? 4 : 3, gradeitems: [oral] }
  });
  const salida = await consultarTrayectoria(5, 3, api);
  assert.deepEqual(salida.materias.map(m => m.errorLectura), [false,true,true]);
  assert.equal(salida.padronesSinLeer, 1);
  assert.deepEqual(salida.evaluaciones.map(e => e.cursoId), [2]);
  assert.doesNotMatch(JSON.stringify(salida), /Detalle privado/);
  await assert.rejects(consultarTrayectoria(5, 7, api), {status:503});
  await assert.rejects(consultarTrayectoria(5, null, fuentes({ listarCursos: falla })), {status:503});
});

test('el padrón vacío no selecciona un alumno de ejemplo', async () => {
  const salida = await consultarTrayectoria(5, null, fuentes({listarAlumnosDeCurso: async () => []}));
  assert.deepEqual(salida, { alumnos: [], alumno: null, materias: [], evaluaciones: [], padronesSinLeer: 0 });
});

test('un token sin permiso para editar cursos puede leer el catálogo sin el campo visible', async () => {
  const salida = await consultarTrayectoria(5, 3, fuentes({
    listarCursos: async () => [{ id: 2, fullname: 'Ciencias', displayname: 'Ciencias' }]
  }));
  assert.equal(salida.evaluaciones.length, 1);
  assert.equal(salida.evaluaciones[0].curso, 'Ciencias');
});

test('limita las lecturas de Moodle a cuatro en paralelo', async () => {
  let vivas = 0, pico = 0;
  async function simular() {
    vivas++;
    pico = Math.max(vivas,pico);
    await new Promise<void>(resolver => setImmediate(resolver));
    vivas--;
  }
  const { materias } = await consultarTrayectoria(5, 3, fuentes({
    listarCursos: async () => Array.from({length: 14}, (_,i) => curso(i+2)),
    listarAlumnosDeCurso: async () => { await simular(); return [ada]; },
    getGradeItems: async (_curso,userid) => { await simular(); return { userid, gradeitems: [] }; }
  }));
  assert.equal(materias.length, 13);
  assert.equal(pico, 4);
});
