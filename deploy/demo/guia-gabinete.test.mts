import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FUENTES } from '../../src/lib/gabinete/evidencia.js';
import { RUTAS, elegirRuta, borradorAcuerdo, priorizarProteccion } from '../../src/lib/gabinete/rutas.js';
import { fechaMasDias } from '../../src/lib/server/gabinete/guia.js';
import { CATEGORIAS } from '../../src/lib/gabinete/categorias.js';

test('cada nivel contiene alternativas y los identificadores son únicos', () => {
  assert.equal(new Set(RUTAS.map(r => r.id)).size, RUTAS.length);
  for (const n of [1,2,3] as const) assert.ok(RUTAS.filter(r=>r.nivel===n).length>=2);
  for (const id of ['asistencia','cico','tutoria','matematica','datos','lectura','vinculo']) {
    assert.equal(elegirRuta(id).id,id);
    assert.equal(elegirRuta(id).nivel,2);
  }
});

test('no se inyectan rutas externas ni se salta el nivel del caso', () => {
  assert.equal(elegirRuta('https://example.org').id,'asistencia');
  assert.equal(elegirRuta('cico',3).nivel,3);
  assert.equal(elegirRuta('individual',1).nivel,1);
  assert.equal(elegirRuta(null,2).nivel,2);
});

test('todas las rutas explican implementación, medida, evidencia y límites', () => {
  for (const r of RUTAS) {
    assert.equal(r.acciones.length,3);
    for(const s of [r.indicador,r.cautela,r.comprobar,r.respaldo,r.revisar,r.ejemplo,...r.acciones]) {
      assert.ok(s.trim().length>25,r.id);
    }
    assert.ok(r.fuentes.length);
    for(const id of r.fuentes) {
      const f=FUENTES[id];
      assert.ok(f.cita && f.titulo && f.tipo);
      assert.equal(new URL(f.url).protocol,'https:');
    }
  }
});

test('un plan propone acciones sin atribuir al estudiante el resultado del ejemplo', () => {
  for(const ruta of RUTAS) {
    const texto=borradorAcuerdo(ruta);
    assert.ok(texto.length<3000);
    assert.ok(texto.startsWith('Propuesta'));
    assert.ok(texto.includes(ruta.indicador));
    assert.ok(!texto.includes(ruta.ejemplo));
    assert.ok(!texto.includes('http'));
  }
});

test('la protección se antepone al plan ordinario en violencia, acoso y categorías urgentes', () => {
  for(const id of ['hostigamiento','violencia_verbal','violencia_fisica','ciberacoso']) {
    assert.ok(priorizarProteccion(['inasistencias',id],false));
  }
  for(const c of CATEGORIAS.flatMap(g=>g.items).filter(c=>c.urgente)) {
    assert.ok(priorizarProteccion([c.id],!!c.urgente));
  }
  assert.equal(priorizarProteccion(['no_entrega'],false),false);
});

test('los recordatorios usan el día escolar de Córdoba incluso tras medianoche UTC', () => {
  const noche=new Date('2026-12-13T01:30:00Z');
  assert.equal(fechaMasDias(0,noche),'2026-12-12');
  assert.equal(fechaMasDias(28,noche),'2027-01-09');
});
