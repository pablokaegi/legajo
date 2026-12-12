import test from 'node:test';
import assert from 'node:assert/strict';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { huellaAsiento, validarFirma } from '../../src/lib/server/services/constancia.ts';
import { intervalo, mensajeFamiliar, paraFamilia } from '../../src/lib/preceptoria/comunicacion.ts';

const a = { id: 19, alumnoMoodleId: 4, cursoMoodleId: 2, fecha: '2026-12-10', preceptorId: 12,
  gravedad: 'leve', motivo: 'Motivo de uso interno', accionesSugeridas: 'Nota interna' };
const huella = huellaAsiento(a);
const adulto = { parte: 'personal', huella };

function firma(parte: string, folio = '') {
  const f = new FormData();
  Object.entries({ parte, folio, conforme: 'si', huella }).forEach(([k, v]) => f.set(k, v));
  return f;
}
test('la versión identifica el texto, la persona, el curso y la fecha del asiento', () => {
  for (const cambio of [{ alumnoMoodleId: 9 }, { cursoMoodleId: 21 }, { motivo: 'Nueva versión' },
    { fecha: '2026-11-10' }, { accionesSugeridas: 'Corrección' }, { id: 4 }]) {
    const nueva = huellaAsiento({ ...a, ...cambio });
    assert.notEqual(nueva, huella);
    assert.ok(validarFirma(firma('personal'), nueva, []).error);
  }
});
test('firma del personal requiere confirmación y no admite sobrescritura ni cambios de parte', () => {
  const f = firma('personal');
  assert.deepEqual(validarFirma(f, huella, []), { parte: 'personal', folio: null });
  assert.ok(validarFirma(f, huella, [adulto]).error);
  assert.ok(validarFirma(firma('administrador'), huella, []).error);
  f.delete('conforme');
  assert.ok(validarFirma(f, huella, []).error);
});
test('las firmas presenciales requieren folio, asiento firmado y versión coincidente', () => {
  for (const parte of ['responsable', 'estudiante']) {
    const f = firma(parte, 'Tomo 3 / Folio 66');
    assert.ok(validarFirma(f, huella, []).error);
    assert.ok(validarFirma(firma(parte), huella, [adulto]).error);
    assert.ok(validarFirma(f, huella, [{ ...adulto, huella: 'anterior' }]).error);
    assert.equal(validarFirma(f, huella, [adulto]).parte, parte);
    assert.ok(validarFirma(f, huella, [adulto, { parte, huella }]).error);
  }
});
test('informe mensual considera el día de la escuela, años bisiestos y meses válidos', () => {
  assert.deepEqual(intervalo('2024-02','2026-12-12'), { inicio:'2024-02-01', fin:'2024-02-29' });
  assert.equal(intervalo('2026-12','2026-12-12')?.fin,'2026-12-12');
  for (const mes of ['2026-13', '2027-01','2026-00','2026-1']) assert.equal(intervalo(mes,'2026-12-12'),null);
});
test('asistencia de familia excluye lo interno, pendiente y duplicado. El mensaje es una lista cerrada', () => {
  const r = { estado:'confirmada', visibilidad:'publica', fecha:'2026-12-10', tipo:'ausente', nota:'Privada' };
  const asistencia = paraFamilia([r, r, { ...r, tipo:'retraso', estado:'registrada' },
    { ...r, tipo:'salida_anticipada', visibilidad:'interna' }]);
  assert.deepEqual(asistencia, { ausente:['2026-12-10'], retraso:[], anticipada:[] });
  const resumen = { ...a, curso:'Ciencias', inicio:'2026-12-01', fin:'2026-12-12', asistencia, amonestaciones:2,
    reincorporaciones:['2026-12-03'], alumnoNombre:'Alumno de prueba', resumenActa:'Acta interna' };
  const ninguno = { asistencia:false, convivencia:false, reincorporacion:false, entrevista:false };
  assert.equal(mensajeFamiliar(resumen, ninguno),'');
  const breve = mensajeFamiliar(resumen,{...ninguno, asistencia:true});
  assert.match(breve,/Ausencias · 1/);
  assert.doesNotMatch(breve,/Privada|intern|Alumno de prueba|Amonestaciones|Reincorporaciones|acta/i);
  const completo = mensajeFamiliar(resumen,{asistencia:true, convivencia:true, reincorporacion:true, entrevista:true});
  assert.match(completo,/03\/12\/2026/);
  assert.doesNotMatch(completo,/Privada|intern|Alumno de prueba|motivo|acciones/i);
});
test('el inicializador de la demo descubre la migración aditiva y sus sentencias separadas', () => {
  const migraciones = readMigrationFiles({ migrationsFolder: 'drizzle' });
  const m = migraciones[12];
  // Drizzle toma el máximo de la base, no necesariamente la fecha del índice anterior.
  for (let i = 12; i < migraciones.length; i++) {
    assert.ok(migraciones[i].folderMillis > Math.max(...migraciones.slice(0, i).map(x => x.folderMillis)),
      'La migración ' + i + ' se omitiría en una instalación ya inicializada');
  }
  assert.equal(m?.sql.length,7);
  for (const sql of m!.sql) {
    assert.match(sql,/IF NOT EXISTS/i);
    assert.doesNotMatch(sql,/\b(?:UPDATE|DELETE|DROP|TRUNCATE)\b/i);
  }
});
