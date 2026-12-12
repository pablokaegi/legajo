import { env } from '$env/dynamic/private';
import { error } from '@sveltejs/kit';
import { exigirGabinete } from '$lib/server/gabinete/acceso.js';
import { leerTrayectoria } from '$lib/server/services/trayectoria.js';
import { sintetizarObjetivos } from '$lib/server/services/objetivosTransversales.js';
import { destinoCuestionarioCiencias } from '$lib/server/services/aulaPiloto.js';
import { leerRegistrosCiencias } from '$lib/server/services/registrosCiencias.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const usuarioId = await exigirGabinete(locals.usuario);
  const id = url.searchParams.get('alumno');
  if (id !== null && !/^[1-9]\d*$/.test(id)) error(400, 'Elegí un estudiante válido.');
  const datos = await leerTrayectoria(usuarioId, id === null ? null : Number(id));
  const destino = destinoCuestionarioCiencias();
  const ciencias = destino && datos.alumno && datos.materias.some(m => m.id === destino.cursoId)
    ? await leerRegistrosCiencias(destino.cursoId, Number(env.MOODLE_AULA_TAREA_ID), [datos.alumno.id])
    : null;
  return {
    ...datos,
    objetivos: sintetizarObjetivos(datos.evaluaciones),
    tieneCiencias: !!ciencias, errorFicha: ciencias?.fichas === null,
    ficha: ciencias?.fichas?.[0] ?? null
  };
};
