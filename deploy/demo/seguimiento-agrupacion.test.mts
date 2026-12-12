// node --import tsx --test deploy/demo/seguimiento-agrupacion.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  detalleReservado, evaluacionAdulta, finalizado, gruposLegado, hashEncuesta, leerGrupos, nuevaEncuesta,
  participantes, respuesta, votosActivos
} from '../../src/lib/server/agrupamientos/seguimiento.js';

const padron = [{ id: 1, nombre: 'Luna' }, { id: 2, nombre: 'Juan' }, { id: 3, nombre: 'María' }];
const oficial = JSON.stringify([[{ id: 1, nombre: 'No difundir', puntaje: 4 }, { id: 2 }], [{ id: 3 }, { id: 4 }]]);
const sesion = { grupoId: 4, estado: 'cerrada', finalizado: false, hasta: '2026-10-15' };

test('la encuesta exige grupo oficial y período vencido o finalizado expresamente', () => {
  assert.equal(finalizado(sesion, '2026-10-15'), false);
  assert.equal(finalizado(sesion, '2026-10-16'), true);
  assert.equal(finalizado({ ...sesion, finalizado: true }, '2026-10-02'), true);
  assert.equal(finalizado({ ...sesion, finalizado: true, grupoId: null }, '2026-10-16'), false);
  assert.equal(finalizado({ ...sesion, estado: 'abierta' }, '2026-10-16'), false);
  assert.equal(finalizado({ ...sesion, hasta: '2026-02-31' }, '2026-10-16'), false);
  assert.equal(finalizado({ ...sesion, hasta: null }, '2026-10-16'), false);
});

test('las claves son personales, opacas y reemplazables sin almacenar su valor', () => {
  const primera = nuevaEncuesta();
  const segunda = nuevaEncuesta();
  assert.match(primera.clave, /^[a-f0-9]{64}$/);
  assert.notEqual(primera.clave, primera.tokenHash);
  assert.equal(hashEncuesta(primera.clave), createHash('sha256').update(primera.clave).digest('hex'));
  assert.notEqual(primera.tokenHash, segunda.tokenHash);
  for (const valor of [null, 0, '', 'a'.repeat(63), 'Z'.repeat(64), primera.clave + 'x']) assert.equal(hashEncuesta(valor), null);
});

test('no se autoriza una agrupación dañada, con IDs ambiguos, duplicados o inválidos', () => {
  for (const raw of ['{', '{}', '[]', '[[]]', '[[{"id":0}]]', '[[{"id":"2"}]]', '[[{"id":1}],[{"id":1}]]']) {
    assert.equal(leerGrupos(raw), null);
  }
  assert.deepEqual(leerGrupos(oficial), [[1, 2], [3, 4]]);
});

test('gestión recibe únicamente la ubicación y el avance de los participantes activos', () => {
  const filas = [
    { alumnoMoodleId: 1, respondio: true, vigente: true, tokenHash: 'privado', respuesta: 'regular', comentario: 'Privado' },
    { alumnoMoodleId: 3, respondio: false, vigente: true, tokenHash: 'privado' }
  ];
  assert.deepEqual(participantes(leerGrupos(oficial)!, padron, filas), [
    { id: 1, nombre: 'Luna', grupo: 1, respondio: true, vigente: false },
    { id: 2, nombre: 'Juan', grupo: 1, respondio: false, vigente: false },
    { id: 3, nombre: 'María', grupo: 2, respondio: false, vigente: true }
  ]);
});

test('los votos históricos no reconstruyen una matrícula ausente ni exponen a quienes se dieron de baja', () => {
  const voto = {
    votanteMoodleId: 1, votanteNombre: 'Nombre anterior', bloqueadoMoodleId: 4, bloqueadoNombre: 'Baja',
    calificaciones: [{ id: 4, nombre: 'Baja', puntaje: 3 }, { id: 2, nombre: 'Anterior', puntaje: 1 }]
  };
  assert.deepEqual(votosActivos([voto], []), []);
  assert.deepEqual(votosActivos([voto, voto, { ...voto, votanteMoodleId: 4 }], padron), [{
    votanteMoodleId: 1, votanteNombre: 'Luna', bloqueadoMoodleId: null, bloqueadoNombre: null,
    calificaciones: [{ id: 2, nombre: 'Juan', puntaje: 1 }]
  }]);
});

test('el legado requiere todos los miembros activos y descarta metadatos sensibles del JSON guardado', () => {
  assert.equal(gruposLegado(oficial, padron), null);
  assert.equal(gruposLegado('{', padron), null);
  const raw = JSON.stringify([[{ id: 1, rol: 'registro', nombre: 'Viejo', nota: 8 }, { id: 2, rol: 'reservado' }]]);
  assert.deepEqual(gruposLegado(raw, padron), [[
    { id: 1, nombre: 'Luna', rol: 'registro' }, { id: 2, nombre: 'Juan', rol: undefined }
  ]]);
});

test('el seguimiento distingue puntajes emitidos y recibidos, no cuenta duplicados ni nombres fuera de matrícula', () => {
  const base = { votanteNombre: 'No difundir', bloqueadoNombre: null, bloqueadoMoodleId: null };
  const nota = (id: number, puntaje: number) => ({ id, nombre: 'No difundir', puntaje });
  const resultado = detalleReservado(padron, [
    { ...base, votanteMoodleId: 1, calificaciones: [nota(1, 5), nota(2, 3), nota(2, 5), nota(4, 1)], bloqueadoMoodleId: 3 },
    { ...base, votanteMoodleId: 2, calificaciones: [nota(1, 1), nota(3, 5)] },
    { ...base, votanteMoodleId: 2, calificaciones: [nota(1, 5)] },
    { ...base, votanteMoodleId: 4, calificaciones: [nota(1, 2)], bloqueadoMoodleId: 1 }
  ], [
    { titulo: 'Clase anterior', fecha: '2026-05-10', gruposJson: oficial, tipo: 'bancos' },
    { titulo: 'Inválido', fecha: '2026-05-01', gruposJson: 'no es JSON', tipo: 'bancos' }
  ], [
    { alumnoMoodleId: 1, respuesta: 'funciono', comentario: 'Pude participar.' },
    { alumnoMoodleId: 4, respuesta: 'regular', comentario: 'No difundir' }
  ]);
  assert.deepEqual(resultado[1].emitidas, [{ nombre: 'Juan', puntaje: 3, orden: 1 }]);
  assert.deepEqual(resultado[1].recibidas, [{ nombre: 'Juan', puntaje: 1, orden: 1 }]);
  assert.equal(resultado[1].pideSepararse, 'María');
  assert.deepEqual(resultado[3].pidieronSepararse, ['Luna']);
  assert.deepEqual(resultado[1].historial[0].companeros, ['Juan']);
  assert.deepEqual(resultado[3].historial[0].companeros, []);
  assert.equal(resultado[1].comentario, 'Pude participar.');
  assert.equal(resultado[2].respuesta, null);
  assert.doesNotMatch(JSON.stringify(resultado), /No difundir|Inválido/);
});

test('la encuesta acepta comentario opcional, sin permitir cambiar el participante ni la escala', () => {
  assert.deepEqual(respuesta.parse({ respuesta: 'regular', comentario: '  ', alumno: 8 }), {
    respuesta: 'regular', comentario: null
  });
  assert.equal(respuesta.safeParse({ respuesta: '5', comentario: '' }).success, false);
  assert.equal(respuesta.safeParse({ respuesta: 'funciono', comentario: 'x'.repeat(501) }).success, false);
  assert.equal(evaluacionAdulta.safeParse({ evaluacion: 'no_funciono', nota: 'x'.repeat(1001) }).success, false);
});
