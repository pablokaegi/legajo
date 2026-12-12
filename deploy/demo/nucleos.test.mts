// node --import tsx --test deploy/demo/nucleos.test.mts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  esquemaNucleo, estadoNucleo, inicioDiciembre, instancias, mismoPadron, notaDeOrigen, referenciaAnual,
  vacia, validarCambio, validarNotas, type Columna, type DatosNucleo, type Notas
} from '../../src/lib/aula/nucleos.ts';
import { estadoPromedio, type Criterio, type Registro } from '../../src/lib/aula/procedimental.ts';
import type { MoodleGradeItem } from '../../src/lib/server/moodle/types.ts';
import { consultarSumativas } from '../../src/lib/server/services/sumativasDatos.ts';

const base: DatosNucleo = {
  id: 0, revision: 0, docente: 45, anio: 2026, tipo: 'oral', nucleo: '  Ciclo   del agua  ',
  etapa: 1, fecha: '2026-05-20', itemId: null, enviar: false, confirmaColoquio: false,
  filas: [{ id: 3, ...vacia, inicial: 6 }, { id: 4, ...vacia, ausente: true }]
};

test('el turno 2026 no se adelanta al inicio de diciembre ni se extrapola a otros ciclos', () => {
  assert.equal(inicioDiciembre(2026), '2026-12-14');
  assert.equal(inicioDiciembre(2025), '2025-12-01');
  assert.ok('2026-12-12' < inicioDiciembre(2026));
});

test('el núcleo tiene etapa, año y origen coherentes y no acepta campos calculados por el cliente', () => {
  assert.equal(esquemaNucleo.parse(base).nucleo, 'Ciclo del agua');
  assert.ok(esquemaNucleo.safeParse({ ...base, tipo: 'moodle', itemId: 8,
    filas: base.filas.map(({ id }) => ({ id, ...vacia })) }).success);
  assert.ok(esquemaNucleo.safeParse({ ...base, tipo: 'evaluacion', enviar: true }).success);
  for (const cambio of [
    { tipo: 'moodle' }, { tipo: 'moodle', itemId: 8, enviar: true }, { tipo: 'evaluacion', itemId: 8 },
    { docente: 0 }, { id: -1 }, { etapa: 3 }, { fecha: '2026-02-29' }, { fecha: '2025-05-20' },
    { revision: -1 }, { nucleo: '   ' }, { nucleo: '<agua>' }, { nucleo: 'Agua\nsuelo' },
    { cursoId: 99 }, { filas: [] }, { filas: [{ ...base.filas[0], vigente: 10 }] }
  ]) assert.equal(esquemaNucleo.safeParse({ ...base, ...cambio }).success, false, JSON.stringify(cambio));
});

test('se exige exactamente la matrícula actual, sin omisiones, repetidos ni alumnos ajenos', () => {
  assert.equal(mismoPadron([4, 3], base.filas), true);
  for (const ids of [[3], [3, 4, 5], [3, 3], [3, 5]]) assert.equal(mismoPadron(ids, base.filas), false);
  assert.equal(mismoPadron([3, 4], [{ id: 3 }, { id: 3 }]), false);
});

test('cada parcial admite solo enteros de 1 a 10 o falta de calificación', () => {
  for (const k of instancias) {
    for (const valor of [0, -1, 11, 7.5, '7', Infinity, NaN]) {
      const fila = { ...base.filas[0], [k]: valor };
      assert.equal(esquemaNucleo.safeParse({ ...base, filas: [fila] }).success, false);
      assert.ok(validarNotas(fila));
    }
  }
  for (const n of [1, 6, 7, 10]) assert.equal(notaDeOrigen(n), n);
  for (const n of [0, null, 6.99, -1, 11, Infinity, NaN]) assert.equal(notaDeOrigen(n), null);
});

test('ausencia no equivale a un uno y puede completarse con la primera evaluación reprogramada', () => {
  const ausencia = { ...vacia, ausente: true };
  assert.equal(estadoNucleo(ausencia).vigente, null);
  assert.notEqual(estadoNucleo(ausencia).estado, estadoNucleo(vacia).estado);
  for (const k of instancias) assert.ok(validarNotas({ ...ausencia, [k]: 1 }));
  assert.equal(validarCambio(ausencia, { ...vacia, inicial: 7 }, false), null);
});

test('recuperación secuencial del núcleo pendiente, sin tercer recuperatorio ni compensación', () => {
  const inicial = { ...vacia, inicial: 6 };
  const r1 = { ...inicial, r1: 5 };
  const r2 = { ...r1, r2: 2 };
  assert.equal(validarCambio(inicial, r1, false), null);
  assert.equal(validarCambio(r1, r2, false), null);
  assert.equal(estadoNucleo(r2).vigente, 2);
  assert.equal(estadoNucleo({ ...r2, r2: 7 }).estado, 'Logrado');
  assert.equal(esquemaNucleo.safeParse({ ...base, filas: [{ ...r2, id: 3, r3: 9 }] }).success, false);
  for (const notas of [
    { ...vacia, r1: 8 }, { ...inicial, r2: 8 }, { ...inicial, coloquio: 8 },
    { ...inicial, febrero: 8 }, { ...r1, inicial: 7 }, { ...r2, r1: 7 },
    { ...r2, r2: 7, coloquio: 9 }, { ...r1, r1: 7, febrero: 9 }, { ...r1, coloquio: 7, febrero: 9 }
  ]) assert.ok(validarNotas(notas), JSON.stringify(notas));
});

test('coloquios requieren confirmación y conservan las instancias previas en orden', () => {
  const r1 = { ...vacia, inicial: 3, r1: 6 };
  const dic = { ...r1, coloquio: 4 };
  const feb = { ...dic, febrero: 8 };
  for (const [antes, despues] of [[r1, dic], [dic, feb]]) {
    assert.ok(validarCambio(antes, despues, false));
    assert.equal(validarCambio(antes, despues, true), null);
    assert.ok(validarCambio(despues, antes, true));
  }
  assert.ok(validarCambio(dic, { ...dic, r2: 6 }, true));
  assert.ok(validarCambio({ ...feb, coloquio: null }, feb, true));
  assert.equal(estadoNucleo(feb).vigente, 8);
  assert.match(estadoNucleo({ ...feb, febrero: 6 }).estado, /dirección/);
});

function columna(id: number, etapa: 1 | 2, notas: Notas): Columna {
  return {
    id, tipo: 'evaluacion', nucleo: 'Núcleo ' + id, etapa, fecha: '2026-05-20', revision: 1, itemId: null,
    filas: { 3: { ...notas, ...estadoNucleo(notas), origen: null, sync: '' } }
  };
}

test('la referencia anual requiere ambas etapas y todos los núcleos logrados por el mismo alumno', () => {
  const primera = columna(1, 1, { ...vacia, inicial: 10 });
  const segunda = columna(2, 2, { ...vacia, inicial: 6 });
  const ausente = columna(3, 2, { ...vacia, ausente: true });
  assert.equal(referenciaAnual([], 3).valor, null);
  assert.equal(referenciaAnual([primera], 3).valor, null);
  assert.equal(referenciaAnual([primera, segunda], 3).valor, null);
  assert.deepEqual(referenciaAnual([primera, segunda, ausente], 3),
    { valor: null, pendientes: ['Núcleo 2'], sinNota: ['Núcleo 3'], ambas: true });
  assert.deepEqual(referenciaAnual([primera, segunda], 4).sinNota, ['Núcleo 1', 'Núcleo 2']);
});

test('la referencia anual usa una sola nota vigente por núcleo y redondea al medio punto superior', () => {
  const referencia = (notas: number[]) => referenciaAnual(notas.map((n, i) =>
    columna(i + 1, i < 2 ? 1 : 2, { ...vacia, inicial: 4, r1: n })), 3).valor;
  assert.equal(referencia([7, 7, 7, 7]), 7);
  assert.equal(referencia([7, 7, 7, 8]), 7.5);
  assert.equal(referencia([7, 7, 8, 8]), 7.5);
  assert.equal(referencia([7, 8, 8, 8]), 8);
});

const registro: Registro = { claseId: 4, fecha: '2026-04-12', tareaCompleta: true, participacion: 5,
  actitud: 1, celular: 3, llegadaTarde: true, trabajoAulico: 1 };
const criterio: Criterio = { peso: 30, desde: '2026-03-01', hasta: '2026-12-18', puntuales: false, items: [20] };

test('la ponderación orientativa combina actividades y vigentes, sin reemplazar faltantes por cero', () => {
  const calcular = (vigentes?: (number | null)[]) => estadoPromedio([registro], { 20: 6 }, criterio, vigentes);
  assert.deepEqual(calcular(), calcular([]));
  const p = calcular([8, 10]);
  assert.deepEqual([p.procedimiento, p.sumativa, p.final, p.notasValidas], [10, 8, 8.6, 3]);
  for (const nota of [null, NaN, Infinity, 11, -1]) {
    const incompleto = calcular([8, nota]);
    assert.deepEqual([incompleto.sumativa, incompleto.final, incompleto.notasValidas], [null, null, 2]);
  }
  assert.equal(estadoPromedio([], {}, { ...criterio, items: [], peso: 0 }, [7, 9]).final, 8);
  assert.equal(estadoPromedio([registro], {}, { ...criterio, peso: 100 }, [null]).final, 10);
});

function item(id: number, idnumber: string, graderaw: number): MoodleGradeItem {
  return { id, idnumber, itemname: 'Actividad ' + id, itemtype: 'manual', itemmodule: null, grademin: 0,
    grademax: 100, graderaw, gradepercent: graderaw, gradeformatted: String(graderaw), feedback: null };
}

test('Moodle permite contrastar las réplicas publicadas sin ofrecerlas como otra actividad', async () => {
  const resultado = await consultarSumativas(2, [3, 4], {
    async getGradeItems(_curso, userid) {
      const gradeitems = [
        item(20, 'EXAMEN', 60), item(21, 'ALERE-SUM-abc', userid === 3 ? 80 : 90),
        item(22, 'alere-sum-def', 0), { ...item(23, 'ALERE-SUM-oculta', 50), gradeishidden: true }
      ];
      return { userid, userfullname: 'Estudiante de prueba', gradeitems };
    }
  });
  assert.deepEqual(resultado.items, [{ id: 20, nombre: 'Actividad 20' }]);
  assert.deepEqual(resultado.replicas, { 21: 'ALERE-SUM-abc', 22: 'alere-sum-def' });
  assert.deepEqual(resultado.porAlumno, { 3: { 20: 6, 21: 8, 22: 0 }, 4: { 20: 6, 21: 9, 22: 0 } });
  const vigentes = [estadoNucleo({ ...vacia, inicial: 4, r1: 8 }).vigente];
  const seleccion = { ...criterio, items: resultado.items.map(i => i.id) };
  const p = estadoPromedio([registro], resultado.porAlumno[3], seleccion, vigentes);
  assert.deepEqual([p.notasValidas, p.sumativa, p.final], [2, 7, 7.9]);
});

test('una réplica nunca regresa al catálogo si un informe omitió su idnumber', async () => {
  for (const padron of [[3, 4], [4, 3]]) {
    const resultado = await consultarSumativas(2, padron, {
      async getGradeItems(_curso, userid) {
        return { userid, userfullname: 'Estudiante de prueba',
          gradeitems: [item(21, userid === 3 ? 'ALERE-SUM-abc' : '', 70)] };
      }
    });
    assert.deepEqual(resultado.items, []);
    assert.deepEqual(resultado.replicas, { 21: 'ALERE-SUM-abc' });
    assert.deepEqual(resultado.porAlumno, { 3: { 21: 7 }, 4: { 21: 7 } });
  }
});

test('sin idnumber se distingue el nombre exacto de réplica de una actividad normal', async () => {
  const oral = 'Alere · Oral · Ciclo del agua · 2026 #4';
  const examen = 'Alere · Evaluación · Suelo · 2026 #6';
  const normal = 'Alere · Oral · Ciclo del agua · 2026';
  const resultado = await consultarSumativas(2, [3], {
    async getGradeItems(_curso, userid) {
      return { userid, userfullname: 'Estudiante de prueba', gradeitems:
        [oral, examen, normal].map((itemname, i) => ({ ...item(30 + i, '', 80), itemname, idnumber: null })) };
    }
  });
  assert.deepEqual(resultado.items, [{ id: 32, nombre: normal }]);
  assert.deepEqual(resultado.replicas, { 30: oral, 31: examen });
  assert.deepEqual(resultado.porAlumno, { 3: { 30: 8, 31: 8, 32: 8 } });
});
