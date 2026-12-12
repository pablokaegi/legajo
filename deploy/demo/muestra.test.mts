// node --import tsx --test deploy/demo/muestra.test.mts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  datosKiosko, enviarVoto, muestraDe, nombresVisibles, padronActivo, paseIndividual, validarVoto,
  verificarPase, votacionAbierta, type SesionMuestra
} from '../../src/lib/server/agrupamientos/muestra.ts';
import type { AlumnoRef } from '../../src/lib/server/agrupamientos/tipos.ts';

const alumnos = Array.from({ length: 20 }, (_, k) => ({ id: k + 1, nombre: 'Estudiante ' + (k + 1) }));
const curso = alumnos.map(a => ({ id: a.id, fullname: a.nombre }));
const sesion = {
  id: 100, tipo: 'bancos', criterio: 'afinidad', estado: 'abierta', finalizado: false,
  fecha: '2026-03-01', hasta: null, semilla: '1f'.repeat(32), cantidadEvaluar: 5,
  permiteBloqueo: true, modoVoto: 'calificacion', padronJson: JSON.stringify(alumnos)
} satisfies SesionMuestra;
const legado = { ...sesion, tipo: 'legado', semilla: null, padronJson: null, cantidadEvaluar: 3 };
const nom = { ...legado, modoVoto: 'nominacion' };
const token = { ...sesion, votoToken: 'token-de-prueba' };
const clave = 'solo-prueba-'.repeat(4);
const seleccion = muestraDe(sesion, 1, alumnos).map(({ id }, k) => ({ id, puntaje: k + 1 }));
const fuera = alumnos.find(a => a.id !== 1 && !seleccion.some(c => c.id === a.id))!.id;

function formulario(datos: unknown = seleccion, bloqueo = '', votante = '1') {
  const fd = new FormData();
  fd.set('votanteMoodleId', votante);
  fd.set('calificaciones', JSON.stringify(datos));
  fd.set('bloqueadoMoodleId', bloqueo);
  return fd;
}

test('la sesión admite solo afinidad y hasta el último día de Córdoba inclusive', () => {
  const s = { ...sesion, hasta: '2026-04-01' };
  assert.equal(votacionAbierta(s, '2026-04-01'), true);
  assert.equal(votacionAbierta(s, '2026-04-02'), false);
  for (const alteracion of [
    { estado: 'cerrada' }, { finalizado: true }, { criterio: 'azar' }, { criterio: 'desempeno' },
    { hasta: '2026-02-30' }, { tipo: 'desconocido' }, { modoVoto: 'nominacion' },
    { semilla: null }, { cantidadEvaluar: 2 }
  ]) assert.equal(votacionAbierta({ ...s, ...alteracion }, '2026-03-01'), false);
});

test('la muestra es estable aunque cambie el orden de Moodle y todos reciben igual número de valoraciones', () => {
  for (const tipo of ['bancos', 'trabajo']) {
    for (let cantidad = 1; cantidad <= alumnos.length; cantidad++) {
      const lista = alumnos.slice(0, cantidad);
      const recibidas = new Map(lista.map(a => [a.id, 0]));
      const limite = Math.min(5, cantidad - 1);
      for (const a of lista) {
        const s = { ...sesion, tipo };
        const muestra = muestraDe(s, a.id, lista).map(c => c.id);
        assert.equal(muestra.length, limite);
        assert.equal(new Set(muestra).size, limite);
        assert.ok(!muestra.includes(a.id));
        assert.deepEqual(muestraDe(s, a.id, [...lista].reverse()).map(c => c.id), muestra);
        for (const id of muestra) recibidas.set(id, recibidas.get(id)! + 1);
      }
      for (const n of recibidas.values()) assert.equal(n, limite);
    }
  }
  const actual = muestraDe(sesion, 1, alumnos);
  assert.notDeepEqual(muestraDe({ ...sesion, semilla: '06'.repeat(32) }, 1, alumnos), actual);
  assert.notDeepEqual(muestraDe({ ...sesion, id: 101 }, 1, alumnos), actual);
  assert.deepEqual(muestraDe(sesion, 99, alumnos), []);
});

test('la nómina congelada excluye bajas y altas posteriores y falla de forma cerrada si se daña', () => {
  const actuales = [...curso.slice(1), { id: 200, fullname: 'Alta posterior' }];
  assert.deepEqual(padronActivo(sesion, actuales), alumnos.slice(1));
  assert.equal(padronActivo(legado, actuales).at(-1)?.id, 200);
  for (const padronJson of [null, '', '{', '[{}]', JSON.stringify([alumnos[0], alumnos[0]])]) {
    assert.deepEqual(padronActivo({ ...sesion, padronJson }, curso), []);
  }
  assert.deepEqual(padronActivo(sesion, [...curso, curso[0]]), []);
});

test('todas las puntuaciones enteras de 1 a 5 son válidas y el bloqueo es independiente y opcional', () => {
  for (const id of [null, fuera, seleccion[0].id]) {
    const datos = seleccion.map(c => ({ ...c, nombre: 'Nombre manipulado' }));
    const res = validarVoto(sesion, alumnos, formulario(datos, String(id ?? '')), 1);
    assert.ok('voto' in res);
    assert.equal(res.voto.bloqueadoMoodleId, id);
    assert.equal(res.voto.bloqueadoNombre, id ? alumnos[id - 1].nombre : null);
    assert.deepEqual(res.voto.calificaciones, seleccion.map(c => ({ ...c, nombre: alumnos[c.id - 1].nombre })));
    assert.equal(res.voto.votanteNombre, alumnos[0].nombre);
  }
  const dos = alumnos.slice(0, 2);
  assert.ok('voto' in validarVoto(sesion, dos, formulario([{ id: 2, puntaje: 1 }])));
});

test('el servidor rechaza muestras parciales, duplicadas, ajenas y puntajes adulterados', () => {
  const cola = seleccion.slice(1);
  const cambios = [0, 6, 1.5, '4', true, null].map(puntaje => [{ ...seleccion[0], puntaje }, ...cola]);
  for (const datos of [
    [], null, {}, cola, [seleccion[1], ...cola], [...seleccion, { id: fuera, puntaje: 4 }],
    ...[1, fuera, 200, String(seleccion[0].id)].map(id => [{ id, puntaje: 3 }, ...cola]), ...cambios
  ]) assert.ok('error' in validarVoto(sesion, alumnos, formulario(datos)));
  const form = formulario();
  form.set('calificaciones', '{');
  assert.ok('error' in validarVoto(sesion, alumnos, form));
  assert.ok('error' in validarVoto(sesion, alumnos, formulario(seleccion, '', '200')));
  assert.ok('error' in validarVoto(sesion, alumnos, formulario(), 2));
});

test('no se admite doble bloqueo, autobloqueo, bajas o separación deshabilitada', () => {
  for (const campo of ['votanteMoodleId', 'bloqueadoMoodleId', 'calificaciones']) {
    const fd = formulario(seleccion, '3');
    fd.append(campo, '4');
    assert.ok('error' in validarVoto(sesion, alumnos, fd));
  }
  for (const id of ['1', '0', '200', '3,4', '2.0']) {
    assert.ok('error' in validarVoto(sesion, alumnos, formulario(seleccion, id)));
  }
  assert.ok('error' in validarVoto({ ...sesion, permiteBloqueo: false }, alumnos, formulario(seleccion, '2')));
});

test('la nominación anterior conserva su cupo y no permite elegir y excluir a la misma persona', () => {
  const lista = [2, 3, 4].map(id => ({ id }));
  const res = validarVoto(nom, alumnos, formulario(lista, '5'));
  assert.ok('voto' in res);
  assert.deepEqual(res.voto.calificaciones.map(c => c.puntaje), [5, 5, 5]);
  assert.ok('error' in validarVoto(nom, alumnos, formulario(lista, '2')));
  assert.ok('error' in validarVoto(nom, alumnos, formulario([...lista, { id: 7 }])));
  const previos = muestraDe(legado, 1, alumnos);
  assert.equal(previos.length, 3);
  assert.ok('voto' in validarVoto(legado, alumnos, formulario(previos.map(a => ({ id: a.id, puntaje: 2 })))));
  assert.ok('error' in validarVoto(legado, alumnos, formulario(previos.map(a => ({ id: a.id, puntaje: 1 })))));
});

test('el pase es exclusivo del estudiante y se invalida al retirar, rotar o cambiar la sesión', () => {
  const pase = paseIndividual(token, 1, clave);
  assert.equal(verificarPase(token, pase, clave), 1);
  assert.equal(verificarPase(token, pase.replace(/^1/, '2'), clave), null);
  assert.equal(verificarPase({ ...token, votoToken: 'nuevo' }, pase, clave), null);
  assert.equal(verificarPase({ ...token, votoToken: null }, pase, clave), null);
  assert.equal(verificarPase({ ...token, id: 3 }, pase, clave), null);
  assert.equal(verificarPase(token, pase, clave + 'cambio'), null);
  assert.equal(verificarPase(token, null, clave), null);
  assert.equal(verificarPase(token, paseIndividual(token, 1, undefined), undefined), 1);
  assert.equal(paseIndividual({ ...token, semilla: null }, 1, undefined), '');
});

test('la vista pública omite otros pases, votos, asignaciones, semilla, notas y padrón privado', () => {
  const privada = { ...token, titulo: 'Ciencias', cursoNombre: 'Segundo año', notas: 'Nota interna',
    prediccionJson: 'Privado', permiteBloqueo: false };
  const yaVotaron = new Set([3, 4]);
  const vista = datosKiosko(privada, alumnos, yaVotaron, 1);
  assert.deepEqual(vista.yaVotaron, []);
  assert.deepEqual(Object.keys(vista.asignaciones), ['1']);
  assert.equal(vista.roster.length, 6);
  assert.doesNotMatch(JSON.stringify(vista), /privado|interna|semilla|votoToken|padronJson|prediccionJson|puntaje|pase/i);
  const emitida = datosKiosko(privada, alumnos, yaVotaron, 3);
  assert.deepEqual(emitida.yaVotaron, [3]);
  assert.deepEqual(emitida.asignaciones, {});
  assert.deepEqual(emitida.roster, []);
  assert.equal(datosKiosko({ ...privada, permiteBloqueo: true }, alumnos, yaVotaron, 1).roster.length, alumnos.length);
  assert.deepEqual(datosKiosko(privada, alumnos, yaVotaron, 99).roster, []);
  assert.deepEqual(datosKiosko({ ...privada, estado: 'cerrada' }, alumnos, yaVotaron).roster, []);
  const homonimos = nombresVisibles([{ id: 1, nombre: 'Juan' }, { id: 2, nombre: 'Juan' }]);
  assert.notEqual(homonimos[0].nombre, homonimos[1].nombre);
});

test('el guardado recibe la identidad validada, el token y el padrón. No escribe datos inválidos ni filtra errores internos', async () => {
  const pases = { id: 1, token: 'válido' };
  const escrituras: AlumnoRef[][] = [];
  const ok = await enviarVoto(sesion, alumnos, formulario(), async (id, voto, enlace, padron) => {
    assert.equal(id, sesion.id);
    assert.equal(voto.votanteMoodleId, 1);
    assert.equal(enlace, pases.token);
    escrituras.push(padron);
    return 'ok';
  }, pases);
  assert.deepEqual(ok, { ok: true });
  for (const datos of [sesion, { ...sesion, estado: 'cerrada' }]) {
    const respuesta = await enviarVoto(datos, alumnos, formulario(), async (_id, _voto, _enlace, padron) => {
      escrituras.push(padron);
      return 'ok';
    }, { ...pases, id: datos === sesion ? 2 : 1 });
    assert.ok('error' in respuesta);
  }
  assert.deepEqual(escrituras, [alumnos]);
  for (const estado of ['cerrada', 'ya_voto'] as const) {
    const res = await enviarVoto(sesion, alumnos, formulario(), async () => estado);
    assert.equal(res.estado, 409);
  }
  const falla = await enviarVoto(sesion, alumnos, formulario(), async () => { throw new Error('dato privado'); });
  assert.equal(falla.estado, 503);
  assert.doesNotMatch(JSON.stringify(falla), /privado/);
});
