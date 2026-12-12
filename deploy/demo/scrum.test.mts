// node --import tsx --test deploy/demo/scrum.test.mts
import assert from 'node:assert/strict';
import test from 'node:test';
import { aplicar, ErrorScrum, leerEquipo, nuevoEquipo, type EquipoScrum } from '../../src/lib/aula/scrum.ts';

const hoy = '2026-09-08';
const limites = { desde: '2026-09-01', hasta: '2026-09-30' };
const ids = [31, 42, 56];
const base = nuevoEquipo(2);
const roles = { nombre: 'Exploradores', lider: '31', referente: '42' };
const plan = { operacion: 'iniciar', ...roles, objetivo: 'Explicar el ciclo del agua',
  listo: 'El gráfico describe tres cambios de estado.', desde: hoy, hasta: '2026-09-16' };
const tarea = { operacion: 'tarea', id: '', titulo: 'Observar la evaporación', estado: 'pendiente',
  responsable: '', evidencia: '' };
const daily = { operacion: 'daily', vocero: '56', logro: 'Observamos la condensación',
  proximo: 'Armar un gráfico', bloqueo: 'Falta una cartulina' };
const cierre = { operacion: 'cerrar', producto: 'Póster del ciclo del agua',
  mantener: 'Turnos de exposición', mejorar: 'Revisar el gráfico antes de exponer' };

function formulario(datos: Record<string, string | undefined>) {
  const fd = new FormData();
  for (const [k,v] of Object.entries({ grupoId: '4', equipo: '2', revision: '1', ...datos }))
    if (v !== undefined) fd.append(k,v);
  return fd;
}

function enviar(e: EquipoScrum, datos: Record<string, string | undefined>, fecha = hoy, alumnos = ids) {
  return aplicar(e, formulario(datos), alumnos, fecha, limites);
}

const iniciado = enviar(base, plan);
const conTarea = enviar(iniciado, tarea);
const trabajando = enviar(conTarea, { ...tarea, id: '1', estado: 'curso', responsable: '56', evidencia: 'Borrador A' });
const realizado = enviar(trabajando, { operacion: 'mover', id: '1', estado: 'hecha' });

test('Scrum crea un sprint con roles distintos y conserva la versión de origen', () => {
  assert.deepEqual(base, { nombre: 'Equipo 2', sprints: [] });
  assert.equal(iniciado.nombre, 'Exploradores');
  const s = iniciado.sprints[0];
  assert.deepEqual([s.numero, s.lider, s.referente, s.objetivo, s.listo], [1,31,42,plan.objetivo,plan.listo]);
  assert.deepEqual(s.tareas, []);
  assert.deepEqual(leerEquipo(JSON.stringify(iniciado)), iniciado);
  assert.throws(()=>enviar(iniciado, plan), ErrorScrum);
  assert.throws(()=>enviar(base, tarea), ErrorScrum);
  const cambio = enviar(iniciado, { ...roles, operacion:'roles', lider:'42', referente:'31', nombre:'Agua' });
  assert.equal(cambio.nombre,'Agua');
  assert.deepEqual([cambio.sprints[0].lider,cambio.sprints[0].referente], [42,31]);
  assert.equal(iniciado.sprints[0].lider,31);
});

test('Scrum exige integrantes activos y diferencia el equipo con un único estudiante', () => {
  for (const alumnos of [[], [31,31,42], [31,42,-1], [31,42,1.2], [31,56]])
    assert.throws(()=>enviar(base, plan, hoy, alumnos), ErrorScrum);
  for (const asignacion of [{ lider:'42' }, { referente:'31' }, { referente:'99' }, { lider:' 31 ' }])
    assert.throws(()=>enviar(base, { ...plan, ...asignacion }), ErrorScrum);
  assert.equal(enviar(base, { ...plan, referente:'31' }, hoy, [31]).sprints[0].referente, 31);
  assert.throws(()=>enviar(iniciado, { ...daily, vocero:'45' }), ErrorScrum);
  assert.throws(()=>enviar(iniciado, { ...tarea, responsable:'45' }), ErrorScrum);
  assert.throws(()=>enviar(iniciado, { ...roles, operacion:'roles', referente:'45' }), ErrorScrum);
});

test('Scrum protege frente a operaciones extra, campos múltiples y fechas de cliente', () => {
  for (const datos of [
    { ...daily, fecha:hoy }, { ...cierre, cierre:'sí' }, { ...tarea, estado:'revisada' },
    { ...tarea, id:'1.0' }, { ...daily, vocero:'3.1e1' }, { ...tarea, titulo:'   ' },
    { ...tarea, titulo:'a'.repeat(121) }, { ...tarea, evidencia:'a'.repeat(301) },
    { ...daily, logro:'a'.repeat(401) }, { ...cierre, producto:' ' }, { ...cierre, mejorar:'' },
    { ...cierre, mantener:'' }, { operacion:'eliminar' }
  ]) assert.throws(()=>enviar(iniciado,datos), ErrorScrum);
  for (const d of [{nombre:'a'.repeat(51)}, {objetivo:'a'.repeat(241)}, {listo:''}])
    assert.throws(()=>enviar(base,{...plan,...d}),ErrorScrum);
  for (const clave of ['grupoId','operacion','evidencia','revision']) {
    const fd = formulario(tarea);
    fd.append(clave,'1');
    assert.throws(()=>aplicar(iniciado,fd,ids,hoy,limites), ErrorScrum);
  }
  const adjunto = formulario(tarea);
  adjunto.set('evidencia',new Blob(['archivo']));
  assert.throws(()=>aplicar(iniciado,adjunto,ids,hoy,limites),ErrorScrum);
});

test('Scrum controla responsable, evidencia e identidad de las tareas al crear, editar y mover', () => {
  assert.deepEqual(conTarea.sprints[0].tareas, [
    { id:1, titulo:tarea.titulo, estado:'pendiente', responsable:null, evidencia:'' }
  ]);
  assert.equal(enviar(conTarea, {operacion:'mover', id:'1', estado:'hacer'}).sprints[0].tareas[0].estado,'hacer');
  for (const datos of [
    { ...tarea, estado:'curso' }, { ...tarea, estado:'hecha', responsable:'31' },
    { ...tarea, id:'1', estado:'hecha', evidencia:'Reporte' }, { ...tarea, id:'99' },
    { operacion:'mover', estado:'hecha', id:'1', evidencia:'Informe' },
    { operacion:'mover', estado:'curso', id:'1' }, { operacion:'mover', estado:'hacer', id:'99' }
  ]) assert.throws(()=>enviar(conTarea,datos), ErrorScrum);
  assert.throws(()=>enviar(trabajando,{ operacion:'mover', id:'1', estado:'hecha', evidencia:'  ' }), ErrorScrum);
  assert.equal(realizado.sprints[0].tareas[0].evidencia, 'Borrador A');
  assert.equal(realizado.sprints[0].tareas[0].estado, 'hecha');
  assert.equal(trabajando.sprints[0].tareas[0].estado, 'curso');
  assert.equal(enviar(trabajando,{operacion:'mover', id:'1', estado:'hecha', evidencia:'   Póster   '})
    .sprints[0].tareas[0].evidencia,'Póster');
});

test('Scrum conserva una Daily por equipo y fecha, corrige sin duplicar y preserva días anteriores', () => {
  const uno = enviar(iniciado, daily);
  const dos = enviar(uno, { ...daily, vocero:'31', bloqueo:'' });
  const tres = enviar(dos, daily,'2026-09-09');
  assert.deepEqual(tres.sprints[0].dailies.map(d=>[d.fecha,d.vocero,d.bloqueo]), [
    [hoy,31,''], ['2026-09-09',56,daily.bloqueo]
  ]);
  assert.equal(uno.sprints[0].dailies[0].bloqueo,daily.bloqueo);
  assert.throws(()=>enviar(tres, { ...daily, proximo:'' }, '2026-09-09'),ErrorScrum);
});

test('Scrum registra retrospectiva, congela el sprint y pasa solo pendientes con su ID al siguiente', () => {
  const varios = enviar(enviar(realizado, { ...tarea, responsable:'31', estado:'curso' }), tarea);
  const fin = enviar(enviar(varios,daily), cierre);
  const original = structuredClone(fin);
  for (const datos of [cierre,tarea,daily,{operacion:'roles', ...roles},{operacion:'mover',id:'1',estado:'pendiente'}])
    assert.throws(()=>enviar(fin,datos), ErrorScrum);
  const siguiente = enviar(fin, {...plan, lider:'42',referente:'56'});
  const s = siguiente.sprints[1];
  assert.equal(s.numero,2);
  assert.deepEqual(s.tareas.map(t=>[t.id,t.estado,t.responsable]),[[2,'pendiente',31],[3,'pendiente',null]]);
  assert.deepEqual(s.dailies,[]);
  assert.equal(s.cierre,null);
  assert.equal(siguiente.sprints[0].cierre?.producto,cierre.producto);
  assert.deepEqual(fin,original);
  const cambio = enviar(siguiente, { ...tarea, id:'2', titulo:'Nueva evidencia' });
  assert.deepEqual(cambio.sprints[0],original.sprints[0]);
  assert.equal(enviar(siguiente,tarea).sprints[1].tareas[2].id,4);
  const sinArrastre = enviar(enviar(realizado,cierre),plan);
  assert.equal(enviar(sinArrastre,tarea).sprints[1].tareas[0].id,2);
  assert.throws(()=>enviar(sinArrastre,{...tarea,id:'1'}),ErrorScrum);
});

test('Scrum controla fechas de planificación y deja cerrar al vencer el sprint o el agrupamiento', () => {
  for (const fechas of [
    {desde:'2026-08-31'}, {hasta:'2026-10-01'}, {desde:'2026-02-29'},
    {desde:'2026-09-01',hasta:'2026-09-07'}, {desde:'2026-09-20'}
  ]) assert.throws(()=>enviar(base,{...plan,...fechas}),ErrorScrum);
  const futuro = enviar(base,{...plan,desde:'2026-09-12'});
  assert.equal(enviar(futuro,tarea).sprints[0].tareas.length,1);
  assert.throws(()=>enviar(futuro,daily),ErrorScrum);
  assert.throws(()=>enviar(futuro,cierre),ErrorScrum);
  assert.equal(enviar(futuro,daily,plan.hasta).sprints[0].dailies.length,1);
  for (const fin of ['2026-09-17','2026-10-01']) {
    for (const datos of [daily,tarea,{operacion:'roles',...roles}])
      assert.throws(()=>enviar(iniciado,datos,fin),ErrorScrum);
    assert.equal(enviar(iniciado,cierre,fin).sprints[0].cierre?.fecha,fin);
  }
  const cerrado = enviar(iniciado,cierre,'2026-09-14');
  assert.throws(()=>enviar(cerrado,plan,'2026-09-14'),ErrorScrum);
  assert.equal(enviar(cerrado,{...plan,desde:'2026-09-14'},'2026-09-14').sprints.length,2);
  assert.throws(()=>enviar(base,plan,'2026-09-00'),ErrorScrum);
});

test('Scrum permite reparar roles o cerrar tras una baja y conserva las evidencias históricas', () => {
  const presentes = [31,42];
  assert.throws(()=>enviar(trabajando,{operacion:'mover',id:'1',estado:'hecha'},hoy,presentes),ErrorScrum);
  const cerrado = enviar(trabajando,cierre,hoy,presentes);
  const siguiente = enviar(cerrado,plan,hoy,presentes);
  assert.equal(siguiente.sprints[0].tareas[0].responsable,56);
  assert.equal(siguiente.sprints[1].tareas[0].responsable,null);
  assert.throws(()=>enviar(trabajando,daily,hoy,[42,56]),ErrorScrum);
  const corregido=enviar(trabajando,{operacion:'roles',...roles,lider:'56'},hoy,[42,56]);
  assert.equal(enviar(corregido,daily,hoy,[42,56]).sprints[0].dailies.length,1);
  assert.ok(enviar(trabajando,cierre,hoy,[42,56]).sprints[0].cierre);
});

test('Scrum rechaza JSON roto, estados imposibles e historiales con tareas o reuniones duplicadas', () => {
  const s = enviar(realizado,daily).sprints[0];
  const datos = [
    null, { ...base, extra:'x' }, { ...base, sprints:[s,s] },
    ...[{numero:2}, {tareas:[s.tareas[0],s.tareas[0]]}, {dailies:[s.dailies[0],s.dailies[0]]},
      {tareas:[{...s.tareas[0],evidencia:''}]}, {dailies:[{...s.dailies[0],fecha:'2026-11-12'}]},
      {tareas:Array.from({length:201},(_,i)=>({...s.tareas[0],id:i+1}))}].map(c=>({...base,sprints:[{...s,...c}]}))
  ];
  for(const x of datos) assert.throws(()=>leerEquipo(JSON.stringify(x)),ErrorScrum);
  assert.throws(()=>leerEquipo('{"nombre":'),ErrorScrum);
  assert.throws(()=>leerEquipo(' '.repeat(2_000_001)),ErrorScrum);
});
