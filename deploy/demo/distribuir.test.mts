// node --import tsx --test deploy/demo/distribuir.test.mts
import assert from 'node:assert/strict';
import test from 'node:test';
import { distribuir, type OpcionesDistribucion } from '../../src/lib/server/agrupamientos/distribuir.ts';
import type { AlumnoRef, VotoParsed } from '../../src/lib/server/agrupamientos/tipos.ts';

const bancos: OpcionesDistribucion = { tipo: 'bancos', criterio: 'afinidad', tamano: 4 };
const trabajo: OpcionesDistribucion = { tipo: 'trabajo', criterio: 'afinidad', tamano: 4 };
const padron = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1, nombre: 'Alumno ' + (i + 1) }));
const ids = (grupos: AlumnoRef[][]) => grupos.map(g => g.map(a => a.id));
function voto(id: number, bloqueo: number | null = null, puntos: [number, number][] = []): VotoParsed {
  return { votanteMoodleId: id, votanteNombre: 'Nombre anterior', bloqueadoMoodleId: bloqueo, bloqueadoNombre: null,
    calificaciones: puntos.map(([id, puntaje]) => ({ id, nombre: 'Nombre anterior', puntaje })) };
}
function validar(grupos: AlumnoRef[][], alumnos: AlumnoRef[], votos: VotoParsed[], maximo: number) {
  const ubicacion = new Map<number, number>();
  for (const [i, grupo] of grupos.entries()) {
    assert.ok(grupo.length >= 1 && grupo.length <= maximo);
    for (const a of grupo) {
      assert.ok(!ubicacion.has(a.id));
      ubicacion.set(a.id, i);
    }
  }
  assert.deepEqual(grupos.flat().sort((a,b) => a.id - b.id), alumnos);
  for (const v of votos) {
    if (v.bloqueadoMoodleId !== null && v.votanteMoodleId !== v.bloqueadoMoodleId)
      assert.notEqual(ubicacion.get(v.votanteMoodleId), ubicacion.get(v.bloqueadoMoodleId));
  }
}

test('respeta únicamente la matrícula, conserva nombres actuales y no expone notas ni duplica alumnos', () => {
  const alumnos = [...padron(3), { id: 1, nombre: 'Repetido' }].map(a => ({ ...a, otro: 'privado' }));
  const votos = [voto(1, 1, [[1, 5], [7, 5], [2, 9]]), voto(10, 1, [[1, 5]])];
  const copia = structuredClone({ alumnos, votos });
  assert.deepEqual(distribuir([], votos, bancos), []);
  assert.deepEqual(distribuir(padron(1), votos, trabajo), [padron(1)]);
  const grupos = distribuir(alumnos, votos, bancos);
  validar(grupos, padron(3), [], 2);
  assert.deepEqual({ alumnos, votos }, copia);
});

test('la reciprocidad gana frente a una sola nota alta y la no respuesta es neutral', () => {
  const a = padron(3);
  assert.deepEqual(ids(distribuir(a, [voto(1, null, [[2,5],[3,4]]), voto(3, null, [[1,4]])], bancos)), [[1,3],[2]]);
  assert.deepEqual(ids(distribuir(a, [voto(1, null, [[2,1]])], bancos)), [[1,3],[2]]);
  assert.deepEqual(ids(distribuir(a, [voto(1, null, [[2,5],[3,4]]), voto(2, null, [[1,1]])], bancos)), [[1,3],[2]]);
});

test('con afinidad similar rota parejas y no deja siempre solo al mismo alumno', () => {
  const anteriores = [[1,2],[3,4],[5]];
  const r = ids(distribuir(padron(5), [], { ...bancos, anteriores }));
  assert.equal(r.filter(g => g.length === 1).length, 1);
  for (const g of r) assert.ok(!anteriores.some(v => String(v) === String(g)));
  const votos = [voto(1,null,[[2,5]]),voto(2,null,[[1,5]])];
  assert.deepEqual(ids(distribuir(padron(4), votos, { ...bancos, anteriores }))[0], [1,2]);
});

test('bancos encuentra la cantidad máxima de parejas para todos los grafos de hasta seis estudiantes', () => {
  // Verificación independiente por enumeración de las parejas permitidas.
  for (let n = 1; n <= 6; n++) {
    const alumnos = padron(n);
    const pares: [number,number][] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) pares.push([i,j]);
    for (let mascara = 0; mascara < 2 ** pares.length; mascara++) {
      const votos: VotoParsed[] = [];
      const libres = Array(n).fill(0);
      for (const [k, [a,b]] of pares.entries()) {
        if (mascara & (1 << k)) votos.push(voto(a+1,b+1));
        else { libres[a] |= 1 << b; libres[b] |= 1 << a; }
      }
      function maximo(restan: number): number {
        if (!restan) return 0;
        const u = 31 - Math.clz32(restan);
        const sinU = restan ^ (1 << u);
        let valor = maximo(sinU);
        for (let v = 0; v < u; v++) if ((sinU & libres[u]) & (1 << v))
          valor = Math.max(valor, 1 + maximo(sinU ^ (1 << v)));
        return valor;
      }
      const grupos = distribuir(alumnos, votos, bancos);
      assert.equal(n - grupos.length, maximo((1 << n) - 1), 'n=' + n + ', máscara=' + mascara);
      validar(grupos, alumnos, votos, 2);
    }
  }
});

test('grupos sin restricciones equilibrados para padrones pares e impares, de 2 a 10 por equipo', () => {
  for (const criterio of ['azar','afinidad','desempeno'] as const) {
    for (let n = 1; n <= 31; n++) for (let tamano = 2; tamano <= 10; tamano++) {
      const alumnos = padron(n);
      const grupos = distribuir(alumnos, [], { ...trabajo, criterio, tamano });
      validar(grupos, alumnos, [], tamano);
      const tamanos = grupos.map(g => g.length);
      assert.equal(grupos.length, Math.ceil(n / tamano));
      assert.ok(Math.max(...tamanos) - Math.min(...tamanos) <= 1);
    }
  }
});

test('los bloqueos unilaterales prevalecen sobre afinidad, tamaño y criterio incluso con aislamiento total', () => {
  const a = padron(12);
  const todos = a.flatMap(x => a.filter(y => y.id > x.id).map(y => voto(x.id, y.id, [[y.id,5]])));
  for (const criterio of ['azar','afinidad','desempeno'] as const) for (const modo of [bancos,trabajo]) {
    for (const votos of [todos, todos.filter(v => v.votanteMoodleId === 1), todos.filter((_, i) => i % 3 === 0)]) {
      const g = distribuir(a, votos, { ...modo, criterio });
      validar(g, a, votos, modo.tipo === 'bancos' ? 2 : modo.tamano);
      if (votos === todos) assert.equal(g.length, a.length);
    }
  }
});

test('recupera grupos de afinidad en una matrícula intercalada', () => {
  const alumnos = padron(6);
  const votos = alumnos.map(a => voto(a.id, null, alumnos.filter(b => a.id !== b.id && a.id % 2 === b.id % 2).map(b => [b.id, 5])));
  assert.deepEqual(ids(distribuir(alumnos, votos, { ...trabajo, tamano: 3 })), [[1,3,5],[2,4,6]]);
});

test('en pizarra el mismo sorteo conserva sus grupos, sin usar notas ni calificaciones de afinidad', () => {
  const a = padron(16);
  const opciones = { ...trabajo, criterio:'azar' as const, semilla: 43 };
  const primero = distribuir(a, [voto(1,2)], opciones);
  validar(primero, a, [voto(1,2)], 4);
  assert.deepEqual(distribuir(a, [voto(1,2,[[3,5]])], { ...opciones, notas:{ 1: 10, 2: 9 } }), primero);
  assert.notDeepEqual(distribuir(a, [voto(1,2)], { ...opciones, semilla: 49 }), primero);
});

test('mezcla desempeños, reparte las notas disponibles y distingue un cero real de notas faltantes', () => {
  const alumnos = padron(8);
  const notas = { 1:10,2:9,3:0,4:1,5:NaN,6:Infinity };
  const grupos = distribuir(alumnos, [], { ...trabajo, criterio:'desempeno', notas });
  validar(grupos, alumnos, [], 4);
  for (const grupo of ids(grupos)) {
    assert.equal(grupo.filter(id => id <= 2).length, 1);
    assert.equal(grupo.filter(id => id === 3 || id === 4).length, 1);
    assert.equal(grupo.filter(id => id > 4).length, 2);
  }
  assert.deepEqual(ids(distribuir(padron(4), [], { ...bancos, criterio:'desempeno', notas })), [[1,3],[2,4]]);
  assert.deepEqual(ids(distribuir(padron(4), [], { ...bancos, criterio:'desempeno', notas:{1:10, 3:0} })), [[1,3],[2,4]]);
});
