// node --import tsx --test deploy/demo/cruce-ciencias.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cruzarCiencias } from '../../src/lib/server/services/cruceCiencias.js';

type Entrada = Parameters<typeof cruzarCiencias>;
type Alumno = Entrada[0]['estudiantes'][number];
type Oral = NonNullable<Entrada[1]>[number];
type Ficha = NonNullable<Entrada[2]>[number];

function intento(numero: number, puntajes: (number | null)[] | null): Alumno['intentos'][number] {
  return {
    id: 10 + numero, numero, fecha: 1_800_000_000 + numero * 3600, duracionSegundos: 250,
    estado: puntajes ? 'Finalizado' : 'Pendiente de corrección', puntajes
  };
}
const ada: Alumno = { id: 3, nombre: 'Ada Ficticia', errorLectura: false, intentos: [intento(1, [1, 1, 0])] };
const beto: Alumno = { id: 4, nombre: 'Beto Ficticio', errorLectura: false, intentos: [{ ...intento(1, [0, 1, 1]), id: 21 }] };
const oralAda: Oral = {
  alumnoMoodleId: 3, estado: 'evaluado', versionRubrica: 2, caudales: 2, unidades: 2, justificacion: 1, apoyo: null
};
const oralBeto: Oral = {
  alumnoMoodleId: 4, estado: 'evaluado', versionRubrica: 2, caudales: 1, unidades: 1, justificacion: 2,
  apoyo: 'tiempo_adicional'
};
const acuerdo: Ficha = {
  alumnoMoodleId: 4, ajuste: 'Guía de lectura', ofrecido: 'si', decision: 'pendiente', revision: '2026-12-18'
};
function quiz(...estudiantes: Alumno[]): Entrada[0] {
  return {
    titulo: 'Ciencias', objetivos: ['Calcula caudales', 'Compara caudales', 'Reconoce una comparación justa'],
    limiteIntentos: 1, estudiantes
  };
}

test('Ada y Beto tienen el mismo total en Moodle pero diferentes objetivos por revisar', () => {
  const tablero = cruzarCiencias(quiz(ada, beto), [oralBeto, oralAda], []);
  const [a, b] = tablero.estudiantes;
  assert.equal(tablero.limiteIntentos, 1);
  assert.deepEqual(a.resultados.map(r => [r.criterio, r.nivel, r.actual?.valor]),
    [['caudales', 2, 1], ['caudales', 2, 1], ['justificacion', 1, 0]]);
  assert.deepEqual(b.resultados.map(r => [r.criterio, r.nivel, r.actual?.valor]),
    [['caudales', 1, 0], ['caudales', 1, 1], ['justificacion', 2, 1]]);
  assert.deepEqual(a.oral.puntos, { caudales: 2, unidades: 2, justificacion: 1, nota: 8.33 });
  assert.deepEqual(b.oral.puntos, { caudales: 1, unidades: 1, justificacion: 2, nota: 6.67 });
  assert.match(a.propuesta ?? '', /igual|condici/i);
  assert.match(b.propuesta ?? '', /L\/min|unidades/i);
  for (const estudiante of [a, b]) {
    assert.equal(estudiante.ficha, null);
    assert.ok(estudiante.resultados.every(r => r.cambio === 'Inicial' && r.anterior === null));
  }
});

test('los segundos intentos de la demo permiten ver cambios que el total oculta', () => {
  const [a,b] = cruzarCiencias(quiz(
    { ...ada, intentos: [intento(2, [1, 1, 1]), ...ada.intentos] },
    { ...beto, intentos: [intento(2, [1, 0, 1]), ...beto.intentos] }
  ), [oralAda, oralBeto], [acuerdo]).estudiantes;
  assert.equal(a.logros?.actual.cantidad, 3);
  assert.equal(a.logros?.anterior?.cantidad, 2);
  assert.equal(b.logros?.actual.cantidad, 2);
  assert.equal(b.logros?.anterior?.cantidad, 2);
  assert.deepEqual(b.resultados.map(r => r.cambio), ['Subió', 'Bajó', 'Se mantiene']);
  const [parcial] = cruzarCiencias(quiz({
    ...beto, intentos: [intento(2, [1, null, 1]), ...beto.intentos]
  }), [], []).estudiantes;
  assert.equal(parcial.logros, null);
  assert.equal(parcial.resultados[1].actual?.intento, 1);
});

test('el acuerdo y su oferta se distinguen del apoyo utilizado en el oral y no alteran puntajes', () => {
  const [a, b] = cruzarCiencias(quiz(ada, beto), [oralAda, oralBeto], [acuerdo]).estudiantes;
  assert.equal(a.ficha, null);
  assert.equal(a.oral.apoyo, null);
  assert.deepEqual(b.ficha, { ajuste: 'Guía de lectura', ofrecido: 'si', decision: 'pendiente', revision: '2026-12-18' });
  assert.equal(b.oral.apoyo, 'Tiempo adicional');
  assert.match(b.preguntaApoyo ?? '', /tiempo extra del oral/);
  assert.equal(a.preguntaApoyo, null);
  const [sinApoyo] = cruzarCiencias(quiz(beto), [{ ...oralBeto, apoyo: null }], []).estudiantes;
  assert.equal(sinApoyo.preguntaApoyo, null);
  assert.deepEqual(b.oral.puntos, sinApoyo.oral.puntos);
  assert.deepEqual(b.resultados, sinApoyo.resultados);
});

test('una revisión de la ficha o del oral no genera un nuevo intento', () => {
  const editada = { ...acuerdo, version: 4, decision: 'ajustar' as const, ofrecido: 'no' as const };
  const editado = { ...oralBeto, revision: 7, unidades: 2 };
  const [b] = cruzarCiencias(quiz(beto), [editado], [editada]).estudiantes;
  assert.equal(b.ficha?.decision, 'ajustar');
  assert.equal(b.ficha?.ofrecido, 'no');
  assert.equal(b.oral.puntos?.nota, 8.33);
  assert.equal(b.intentos.length, 1);
  assert.ok(b.resultados.every(r => r.cambio === 'Inicial'));
});

test('se excluyen alumnos sin matrícula activa y campos ajenos al análisis', () => {
  const extra = { ...acuerdo, observacion: 'observación reservada', responsable: 'responsable privado' };
  const oral = { ...oralBeto, devolucion: 'devolución privada' };
  const tablero = cruzarCiencias(quiz(beto), [oralAda, oral], [extra, { ...acuerdo, alumnoMoodleId: 3 }]);
  assert.deepEqual(tablero.estudiantes.map(a => a.id), [4]);
  assert.doesNotMatch(JSON.stringify(tablero), /observacion|responsable|devolucion/);
  assert.deepEqual(cruzarCiencias(quiz(), [oralAda], [acuerdo]).estudiantes, []);
});

test('el historial simulado compara los dos últimos puntajes y conserva el tercer intento pendiente', () => {
  const intentos = [intento(3, null), intento(2, [1, 0, 1]), ...beto.intentos];
  const [b, a] = cruzarCiencias({ ...quiz({ ...beto, intentos }, ada), limiteIntentos: 3 }, [oralBeto], []).estudiantes;
  assert.equal(b.intentos[0].estado, 'Pendiente de corrección');
  assert.deepEqual(b.resultados.map(r => [r.anterior, r.actual, r.cambio]), [
    [{ intento: 1, valor: 0 }, { intento: 2, valor: 1 }, 'Subió'],
    [{ intento: 1, valor: 1 }, { intento: 2, valor: 0 }, 'Bajó'],
    [{ intento: 1, valor: 1 }, { intento: 2, valor: 1 }, 'Se mantiene']
  ]);
  assert.match(b.propuesta ?? '', /mayor|comparación/i);
  assert.ok(a.resultados.every(r => r.cambio === 'Inicial'));
});

test('cada objetivo usa su propia serie y conserva los ceros y los puntajes parciales', () => {
  const intentos = [intento(3, [0.5, null, null]), intento(2, [null, 0, null]), intento(1, [0, null, null])];
  const [a] = cruzarCiencias({ ...quiz({ ...ada, intentos }), limiteIntentos: 3 }, [], []).estudiantes;
  assert.deepEqual(a.resultados.map(r => [r.anterior, r.actual, r.cambio]), [
    [{ intento: 1, valor: 0 }, { intento: 3, valor: 0.5 }, 'Subió'],
    [null, { intento: 2, valor: 0 }, 'Inicial'],
    [null, null, 'Sin datos']
  ]);
});

test('una rúbrica antigua, incompleta o no evaluada no produce evidencia oral comparable', () => {
  for (const fila of [
    { ...oralAda, versionRubrica: 1 }, { ...oralAda, unidades: null },
    { ...oralAda, estado: 'ausente' as const }, { ...oralAda, estado: 'sin_observar' as const }
  ]) {
    const [a] = cruzarCiencias(quiz(ada), [fila], []).estudiantes;
    assert.equal(a.oral.puntos, null);
    assert.ok(a.resultados.every(r => r.nivel === null));
    assert.deepEqual(a.resultados.map(r => r.actual?.valor), [1, 1, 0]);
  }
});

test('los errores de fuentes y la falta de intentos se distinguen de una nota cero', () => {
  const [a, b] = cruzarCiencias(quiz({ ...ada, errorLectura: true }, { ...beto, intentos: [] }), [oralAda], []).estudiantes;
  assert.equal(a.errorLectura, true);
  assert.equal(b.errorLectura, false);
  assert.equal(a.oral.puntos?.nota, 8.33);
  for (const estudiante of [a, b]) {
    assert.deepEqual(estudiante.intentos, []);
    assert.equal(estudiante.propuesta, null);
    assert.ok(estudiante.resultados.every(r => r.actual === null && r.cambio === 'Sin datos'));
  }
  const tablero = cruzarCiencias(quiz(beto), null, null);
  assert.equal(tablero.errorOrales, true);
  assert.equal(tablero.errorFichas, true);
  assert.deepEqual(tablero.estudiantes[0].resultados.map(r => r.actual?.valor), [0, 1, 1]);
});

test('las unidades siguen visibles como próximo paso aunque Moodle tenga los tres objetivos logrados', () => {
  const [b] = cruzarCiencias(quiz({ ...beto, intentos: [intento(1, [1, 1, 1])] }), [oralBeto], []).estudiantes;
  assert.match(b.propuesta ?? '', /unidades/i);
  assert.equal(b.resultados.length, 3);
});
