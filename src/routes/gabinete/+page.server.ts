import { listarCursos } from '$lib/server/services/cursos.js';
import { resumenTablero, listarCasos } from '$lib/server/services/gabinete.js';
import { exigirGabinete, ambitoCasos } from '$lib/server/gabinete/acceso.js';
import { destinoCuestionarioCiencias } from '$lib/server/services/aulaPiloto.js';
import { puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { ESTADOS_CASO } from '$lib/server/gabinete/guia.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const usuarioId = await exigirGabinete(locals.usuario);
  const ambito = await ambitoCasos(usuarioId);
  const destino = destinoCuestionarioCiencias();
  const [resumen, derivados, cursos, verObjetivos] = await Promise.all([
    resumenTablero(ambito),
    listarCasos({ estado: 'derivado' }, ambito),
    ambito === null
      ? listarCursos(true).then(filas => filas.map(c => ({ id: c.id, nombre: c.displayname || c.fullname }))).catch(() => [])
      : ambito.map(c => ({ id: c.id, nombre: c.nombre })),
    destino ? puedeVerEvidenciasDeGabinete(usuarioId, destino.cursoId) : false
  ]);
  return {
    resumen, verObjetivos,
    derivados: derivados.map((d) => ({ ...d.caso, responsable: d.responsable })),
    cursos,
    estados: ESTADOS_CASO
  };
};
