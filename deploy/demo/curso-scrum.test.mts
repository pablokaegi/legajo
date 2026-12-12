import assert from 'node:assert/strict';
import test from 'node:test';
import {miembrosVigentes, identificar, resumen, permisos, sugerirRoles} from '../../src/lib/aula/cursoScrum.ts';
import { ErrorScrum, type Sprint } from '../../src/lib/aula/scrum.ts';

const alumnos=[{id:3,nombre:'Sol'},{id:4,nombre:'Juan'},{id:8,nombre:'Luz'}];
const hoy='2026-12-12';
const periodo={desde:'2026-12-01',hasta:'2026-12-31',finalizado:false};
const sprint:Sprint={numero:1,objetivo:'Compartir',listo:'Todos hablan',desde:hoy,hasta:'2026-12-18',
  lider:3,referente:4,cierre:null,tareas:[
    {id:1,titulo:'Borrador',estado:'hecha',evidencia:'Lámina',responsable:4},
    {id:2,titulo:'Ensayo',estado:'hacer',evidencia:'',responsable:null},
    {id:3,titulo:'Póster',estado:'pendiente',evidencia:'',responsable:null}
  ],dailies:[{fecha:hoy,vocero:8,logro:'Un borrador',proximo:'Ensayar',bloqueo:'Falta tiempo'}]};

test('matrícula vigente, sin reasignar equipos por una baja ni sumar altas',()=>{
  assert.deepEqual(miembrosVigentes([[1],[3,4],[5,6]],alumnos),[
    {numero:1,alumnos:[]},{numero:2,alumnos:alumnos.slice(0,2)},{numero:3,alumnos:[]}
  ]);
});
test('la sugerencia de rotación no repite titular y reparte los dos roles',()=>{
  assert.deepEqual(sugerirRoles(alumnos,sprint),{lider:4,referente:8});
  assert.deepEqual(sugerirRoles(alumnos.slice(0,2),sprint),{lider:4,referente:3});
  assert.deepEqual(sugerirRoles([alumnos[0]]),{lider:3,referente:3});
});
test('un pedido de ayuda se indica sin revelar el texto al listar los equipos',()=>{
  const r=resumen({nombre:'A',sprints:[sprint]},hoy);
  assert.ok(r.dailyHoy && r.necesitaAyuda);
  assert.equal(r.hechas,1);
  assert.equal(r.total,2);
  assert.ok(!JSON.stringify(r).includes('Falta tiempo'));
});
test('el vencimiento permite cerrar, sin reescribir tareas ni diarios previos',()=>{
  assert.ok(permisos(periodo,sprint,hoy,alumnos).daily);
  for(const p of [periodo,{...periodo,finalizado:true}]){
    const x=permisos(p,sprint,'2027-01-01',alumnos);
    assert.ok(x.cerrar && !x.daily && !x.tareas && !x.roles && !x.iniciar);
  }
  const y=permisos({...periodo,finalizado:true},sprint,hoy,alumnos);
  assert.ok(y.cerrar && !y.tareas);
  const z=permisos(periodo,sprint,hoy,alumnos.slice(1));
  assert.ok(!z.rolesValidos && !z.daily && z.roles);
  assert.ok(!permisos(periodo,sprint,hoy,[]).cerrar);
});
test('rechaza revisiones, equipos o grupos sustituidos y operaciones masivas ajenas al inicio',()=>{
  const fd=new FormData();
  for(const [k,v] of Object.entries({equipo:'1',grupoId:'24',revision:'0',operacion:'iniciar',todos:'si'})) fd.set(k,v);
  assert.deepEqual(identificar(fd,24,3),{equipo:1,todos:true,revision:0});
  assert.throws(()=>identificar(fd,25,3),ErrorScrum);
  for(const [k,v] of [['equipo','2.5'],['equipo','4'],['operacion','roles'],['revision','1'],['revision','-1']]){
    const anterior=fd.get(k)!;fd.set(k,v);assert.throws(()=>identificar(fd,24,3),ErrorScrum);fd.set(k,anterior);
  }
  fd.append('grupoId','24');
  assert.throws(()=>identificar(fd,24,3),ErrorScrum);
});
