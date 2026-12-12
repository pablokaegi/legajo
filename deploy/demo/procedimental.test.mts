import assert from 'node:assert/strict';
import test from 'node:test';
import { criterioSchema, esquemaPlan, estadoPromedio, leerItems, validarPlan, campos,
  type Criterio, type Registro, type Fila, type Plan } from '../../src/lib/aula/procedimental.ts';

const base: Registro = { claseId: 1, fecha: '2026-03-01', tareaCompleta: true, participacion: 5,
  actitud: 5, celular: 0, llegadaTarde: false, trabajoAulico: 5 };
const criterio: Criterio = { desde:'2026-03-01', hasta:'2026-04-01', puntuales:false, peso:30, items:[4, 5] };
const notas = { 4: 6, 5: 8 };
const optimo: Fila = { id: 1, incluir: true, conducta: 5, tarde: false, celular: 0, trabajo: 5, tarea: true, participacion: 5 };
const excluida: Fila = { id: 3, incluir: false, conducta: null, tarde: null, celular: null, trabajo: null, tarea: null, participacion: null };
const plan: Plan = { activos: [...campos], filas: [optimo, { ...optimo, id:2, tarde:true, tarea:false, participacion:3 }, excluida] };
const padron = [1, 2, 3].map(id => ({ id, ausente: id === 3, tarde: id === 2 }));

test('curso entero con excepción y ausente, sin atribuir óptimo al excluido', () => {
  assert.equal(validarPlan(esquemaPlan.parse(plan), padron), null);
  for (const filas of [plan.filas.slice(0,2), [optimo, optimo, excluida], [...plan.filas.slice(0,2), {...optimo, id:3}],
    [optimo, {...optimo, id:2}, excluida], [optimo, plan.filas[1], {...excluida,id:4}]])
    assert.ok(validarPlan({...plan, filas}, padron));
});
test('sin criterios, campos fuera de rango, repetidos o datos ajenos no se admiten', () => {
  for (const v of [{ trabajo:6 }, { conducta:0 }, { celular:4 }, { tarea:'false' }, { participacion:2.5 }, { nombre:'Suplantado' }])
    assert.equal(esquemaPlan.safeParse({ ...plan, filas:[{...optimo, ...v}] }).success, false);
  assert.equal(esquemaPlan.safeParse({...plan, activos:[]}).success, false);
  assert.ok(validarPlan({...plan, activos:['tarea','tarea']}, padron));
  assert.ok(validarPlan({...plan, activos:['tarea']}, padron));
  assert.equal(validarPlan({ activos:['trabajo'], filas:[{...excluida,id:1,incluir:true,trabajo:2}] }, [padron[0]]), null);
});
test('30/70 solo pondera tarea y participación aunque cambie el resto de los indicadores', () => {
  const r = estadoPromedio([{...base, actitud:1, celular:3, llegadaTarde:true, trabajoAulico:1}], notas, criterio);
  assert.deepEqual([r.procedimiento,r.sumativa,r.final], [10,7,7.9]);
  const s = estadoPromedio([{...base,tareaCompleta:false,participacion:3}], notas, criterio);
  assert.deepEqual([s.obtenidos,s.posibles,s.procedimiento,s.final], [3,10,3,5.8]);
});
test('cada evidencia activa vale hasta cinco puntos, sin redondeos por clase', () => {
  const r = estadoPromedio([base, {...base,claseId:2,tareaCompleta:null, participacion:2}],notas,criterio);
  assert.deepEqual([r.obtenidos,r.posibles,r.procedimiento,r.final],[12,15,8,7.3]);
  assert.equal(estadoPromedio([{...base,participacion:null,tareaCompleta:null}], notas,criterio).final,null);
});
test('un cero es una nota, las faltantes dejan el promedio pendiente salvo peso cero', () => {
  assert.equal(estadoPromedio([base],{4:0},criterio).final,null);
  assert.equal(estadoPromedio([base],{4:0,5:0},criterio).final,3);
  assert.equal(estadoPromedio([base],{}, {...criterio,peso:100}).final,10);
  assert.equal(estadoPromedio([],notas, {...criterio,peso:0}).final,7);
  assert.equal(estadoPromedio([base],notas, {...criterio,peso:40}).final,8.2);
  assert.equal(estadoPromedio([base],notas, {...criterio,items:[]}).final,null);
});
test('rango inclusivo y registros puntuales solo por adhesión', () => {
  const registros = [{...base, claseId:null}, {...base,fecha:'2026-04-02'}];
  assert.equal(estadoPromedio(registros,notas,criterio).procedimiento,null);
  assert.equal(estadoPromedio(registros,notas,{...criterio,puntuales:true}).procedimiento,10);
});
test('valida la ponderación, las fechas y los identificadores de Moodle', () => {
  assert.equal(criterioSchema.safeParse(criterio).success,true);
  for (const v of [{peso:101},{peso:-1},{peso:3.9},{items:[4,4]},{items:[-1]},{desde:'2026-02-30'},{desde:'2026-05-01'},{hasta:'2027-05-01'}])
    assert.equal(criterioSchema.safeParse({...criterio,...v}).success,false);
  assert.deepEqual(leerItems('{'),[]);
  assert.deepEqual(leerItems('[4,5]'),[4,5]);
});
