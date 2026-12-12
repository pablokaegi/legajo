// node --import tsx --test deploy/demo/arranque-scrum.test.mts
import assert from 'node:assert/strict';
import test from 'node:test';
import { prepararInicio } from '../../src/lib/aula/arranqueScrum.ts';
import { aplicar, nuevoEquipo, ErrorScrum } from '../../src/lib/aula/scrum.ts';

const hoy = '2026-12-12';
const limites = { desde:hoy, hasta:'2026-12-31' };
const seleccionados = [12, 3, 8];
const primero = nuevoEquipo(1);
const segundo = nuevoEquipo(2);

function solicitud() {
  const fd = new FormData();
  const campos = {
    equipo:'1', grupoId:'10', revision:'0', operacion:'iniciar',
    todos:'si', nombre:'  El río  ', lider:'8', referente:'12',
    objetivo:'Explicar el ciclo del agua', listo:'Mostrar el proceso en una maqueta',
    desde:hoy, hasta:'2026-12-19', tareasIniciales:'  Diseñar \r\n   \r\nModelar\nPintar \r Exponer\n'
  };
  for (const [k,v] of Object.entries(campos)) fd.set(k,v);
  return fd;
}

test('Scrum inicia equipos independientes sin alterar el formulario ni el padrón', () => {
  const fd=solicitud(), original=Array.from(fd.entries());
  const a=prepararInicio(fd,1,seleccionados,true,hoy,limites,primero);
  const otros=[10,7,5];
  const b=prepararInicio(fd,2,otros,false,hoy,limites,segundo);
  const x=a.sprints[0], y=b.sprints[0];
  assert.deepEqual([a.nombre,x.lider,x.referente],['El río',8,12]);
  assert.deepEqual([b.nombre,y.lider,y.referente],['Equipo 2',5,7]);
  assert.equal(x.objetivo,y.objetivo);
  assert.equal(x.listo,y.listo);
  assert.deepEqual(x.tareas.map(t=>t.titulo),['Diseñar','Modelar','Pintar','Exponer']);
  assert.deepEqual(x.tareas.map(t=>t.responsable),[3,8,12,3]);
  assert.deepEqual(y.tareas.map(t=>t.responsable),[5,7,10,5]);
  assert.ok([...x.tareas,...y.tareas].every(t=>t.estado==='hacer' && !t.evidencia));
  assert.deepEqual(otros,[10,7,5]);
  assert.deepEqual(Array.from(fd.entries()),original);
  assert.deepEqual(primero,nuevoEquipo(1));
  assert.deepEqual(segundo,nuevoEquipo(2));
  x.tareas[0].titulo='Cambiar diseño';
  assert.equal(y.tareas[0].titulo,'Diseñar');
});

test('Scrum admite un equipo de una persona y evita publicar si falta la matrícula', () => {
  const fd=solicitud();
  const s=prepararInicio(fd,2,[33],false,hoy,limites,segundo).sprints[0];
  assert.equal(s.lider,33);
  assert.equal(s.referente,33);
  assert.ok(s.tareas.every(t=>t.responsable===33));
  for(const ids of [[],[0],[33,33],[33,-1]]) {
    assert.throws(()=>prepararInicio(fd,2,ids,false,hoy,limites,segundo), ErrorScrum);
  }
  assert.throws(()=>prepararInicio(fd,1,[55,56],true,hoy,limites,primero), ErrorScrum);
});

test('Scrum solo permite lote en el primer sprint y la selección individual preserva el historial', () => {
  const fd=solicitud();
  fd.delete('todos');
  assert.throws(()=>prepararInicio(fd,2,[4],false,hoy,limites,segundo),ErrorScrum);
  const equipo=prepararInicio(fd,1,seleccionados,true,hoy,limites,primero);
  const cierre=new FormData();
  cierre.set('operacion','cerrar');
  cierre.set('producto','Diseño inicial');
  cierre.set('mantener','Roles rotativos');
  cierre.set('mejorar','Presentación');
  const previo=aplicar(equipo,cierre,seleccionados,hoy,limites);
  for(const seleccionado of [true,false])
    assert.throws(()=>prepararInicio(solicitud(),1,seleccionados,seleccionado,hoy,limites,previo),ErrorScrum);
  fd.set('tareasIniciales','Redactar conclusiones');
  const continuacion=prepararInicio(fd,1,seleccionados,true,hoy,limites,previo);
  assert.deepEqual(continuacion.sprints[0],previo.sprints[0]);
  assert.deepEqual(continuacion.sprints[1].tareas.map(t=>t.estado),
    ['pendiente','pendiente','pendiente','pendiente','hacer']);
  assert.deepEqual(continuacion.sprints[1].tareas.map(t=>t.id),[1,2,3,4,5]);
});

test('Scrum admite entre cero y doce consignas y protege los límites de cada línea', () => {
  const fd=solicitud();
  const crear=()=>prepararInicio(fd,1,seleccionados,true,hoy,limites,primero);
  fd.delete('tareasIniciales');
  assert.equal(crear().sprints[0].tareas.length,0);
  fd.set('tareasIniciales','\r\n   \r \n');
  assert.equal(crear().sprints[0].tareas.length,0);
  fd.set('tareasIniciales',Array(12).fill('A'.repeat(120)).join('\n'));
  assert.equal(crear().sprints[0].tareas.length,12);
  for(const texto of [Array(13).fill('Investigar').join('\n'),'A'.repeat(121),'Revisar\n\u0000']) {
    fd.set('tareasIniciales',texto);
    assert.throws(crear,ErrorScrum);
  }
  assert.deepEqual(primero.sprints,[]);
});

test('Scrum rechaza cargas masivas manipuladas, repetidas y con adjuntos', () => {
  for(const clave of ['lider','referente','nombre','equipo','todos','tareasIniciales','operacion']) {
    const fd=solicitud();
    fd.append(clave,'si');
    assert.throws(()=>prepararInicio(fd,2,[55],false,hoy,limites,segundo), ErrorScrum);
    fd.set(clave,new Blob(['entrada']));
    assert.throws(()=>prepararInicio(fd,2,[55],false,hoy,limites,segundo), ErrorScrum);
  }
  for(const [k,v] of [['todos','on'],['operacion','roles'],['otro','dato']]){
    const fd=solicitud();
    fd.set(k,v);
    assert.throws(()=>prepararInicio(fd,1,seleccionados,true,hoy,limites,primero),ErrorScrum);
  }
});
