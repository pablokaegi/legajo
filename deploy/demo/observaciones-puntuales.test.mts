import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { generarPDF, generarXLS } from '../../src/lib/server/services/export.ts';
import { IndicadoresPuntuales, leerIndicadores, tieneIndicadores } from '../../src/lib/informes/puntual.ts';

test('puntual con solo nota interna no genera óptimos ni ceros', () => {
  const form = new FormData();
  form.set('observacionTexto', 'Recordar material.');
  const res = leerIndicadores(form);
  assert.ok(res.success);
  assert.deepEqual(res.data, {
    tareaCompleta: null, participacion: null, actitud: null, celular: null, llegadaTarde: null, trabajoAulico: null
  });
  assert.equal(tieneIndicadores(res.data), false);
});

test('cada criterio funciona solo y con valores false o cero', () => {
  for (const [campo, valor] of Object.entries({
    tareaCompleta: false, participacion: 1, actitud: 5, celular: 0, llegadaTarde: false, trabajoAulico: 3
  })) {
    const form = new FormData();
    form.set(campo, String(valor));
    const res = leerIndicadores(form);
    assert.ok(res.success);
    assert.equal(tieneIndicadores(res.data), true);
    assert.deepEqual(Object.entries(res.data).filter(([,v]) => v !== null), [[campo, valor]]);
  }
});

test('el esquema de la API y el formulario rechazan tipos, valores fuera de rango y campos duplicados', () => {
  for (const [campo, valor] of [
    ['celular', 4], ['celular', -1], ['actitud', 0], ['trabajoAulico', 6],
    ['participacion', '3abc'], ['llegadaTarde', 0], ['tareaCompleta', 'no'], ['celular', '']
  ] as const) {
    const form = new FormData();
    form.set(campo, String(valor));
    assert.equal(leerIndicadores(form).success, false);
    assert.equal(IndicadoresPuntuales.safeParse({ [campo]: valor }).success, false);
  }
  const form = new FormData();
  form.append('celular', '3');
  form.append('celular', '2');
  assert.equal(leerIndicadores(form).success, false);
});

test('exportación interna separa orígenes y conserva ceros, valores negativos y notas largas', async () => {
  const puntual = {
    id: 1, usuarioId: 42, alumnoNombre: 'Juan', alumnoMoodleId: 4, cursoNombre: 'Ciencias', cursoMoodleId: 2,
    fecha: '2026-12-10', createdAt: new Date(), observacionTexto: 'Nota interna de prueba. '.repeat(20),
    tareaCompleta: false, participacion: 3, actitud: 4, trabajoAulico: null, celular: null, llegadaTarde: null, claseId: null
  };
  const datos = [puntual, { ...puntual, id: 2, claseId: 55, celular: 0, trabajoAulico: 5, llegadaTarde: false }];
  const libro = XLSX.read(generarXLS(datos), { type: 'buffer' });
  const filas = XLSX.utils.sheet_to_json<Record<string, string | number>>(libro.Sheets.Observaciones);
  assert.equal(filas[0].Origen, 'Observación puntual');
  assert.equal(filas[1].Origen, 'Planilla de clase');
  assert.equal(filas[0]['Celular (advertencias)'], '—');
  assert.equal(filas[1]['Celular (advertencias)'], 0);
  assert.equal(filas[1]['Llegada tarde'], 'No');
  assert.equal(filas[1]['Trabajo áulico'], '5/5');
  assert.equal(filas[1]['Nota interna'], puntual.observacionTexto);
  assert.equal(filas[0].Conducta, '4/5 (Bueno)');
  assert.equal(filas[0]['Tarea completa'], 'No');
  const pdf = await generarPDF(Array.from({ length: 20 }, (_, i) => datos[i % 2]), 'Uso interno');
  assert.ok(pdf.toString('ascii', 0, 5) === '%PDF-');
  assert.ok((pdf.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length >= 2);
});
