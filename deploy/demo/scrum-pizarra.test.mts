import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paraPizarra } from '../../src/lib/server/agrupamientos/pizarra.ts';

const padron = [
  { id: 11, nombre: 'Cora' },
  { id: 12, nombre: 'Luz' },
  { id: 13, nombre: 'Iván' }
];
const grupo = {
  id: 8, nombre: 'Expo', sesion: 'Ciencias', metaJson: 'reservado',
  grupos: [
    [{ id: 10, nombre: 'Baja', rol: null }],
    padron.map(a => ({ id: a.id, nombre: 'Histórico', rol: null }))
  ]
};
const activo = {
  grupoId: 8, equipo: 2, nombre: 'Los colores', lider: 11, referente: 12,
  contenido: 'reservado', notas: 'reservado'
};

test('la pizarra conserva el número de equipo tras las bajas y omite contenido, notas y nombres históricos', () => {
  const proyectadas = paraPizarra([grupo], padron, [
    { ...activo, equipo: 1, nombre: 'Baja' },
    activo,
    { ...activo, grupoId: 9, nombre: 'Otra materia' }
  ]);
  assert.deepEqual(proyectadas, [{
    id: 8, nombre: 'Expo', sesion: 'Ciencias',
    grupos: [{
      numero: 2, nombre: 'Los colores',
      miembros: [
        { id: 11, nombre: 'Cora', rol: 'Líder de equipo' },
        { id: 12, nombre: 'Luz', rol: 'Referente de entrega' },
        { id: 13, nombre: 'Iván', rol: 'Integrante' }
      ]
    }]
  }]);
  assert.deepEqual(paraPizarra([], padron, [activo]), []);
  assert.deepEqual(paraPizarra([grupo], [], [activo]), []);
});

test('un mismo integrante puede cubrir ambos roles en un sprint', () => {
  const datos = paraPizarra([grupo], padron, [{ ...activo, referente: 11 }]);
  assert.equal(datos[0].grupos[0].miembros[0].rol, 'Líder de equipo · Referente de entrega');
});

test('al retirar la proyección del sprint se restauran solo los roles propios de la agrupación', () => {
  const anterior = { ...grupo, grupos: [[{ id: 11, rol: 'Secretaría' }]] };
  assert.deepEqual(paraPizarra([anterior], padron, [activo])[0].grupos, [{
    numero: 1, nombre: null, miembros: [{ id: 11, nombre: 'Cora', rol: 'Secretaría' }]
  }]);
  assert.ok(paraPizarra([grupo], padron, [])[0].grupos[0].miembros.every(m => m.rol === null));
});
