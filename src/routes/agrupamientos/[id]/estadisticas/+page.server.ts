import { error } from '@sveltejs/kit';
import { puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { listarVotos, modoDe } from '$lib/server/services/agrupamientos.js';
import { nombresVisibles, padronActivo } from '$lib/server/agrupamientos/muestra.js';
import { votosActivos } from '$lib/server/agrupamientos/seguimiento.js';
import { matriculaComprobada, obtenerConducta } from '$lib/server/services/perfilAlumnos.js';
import { calcularEstadisticas } from '$lib/server/agrupamientos/estadisticas.js';
import { analizarRelacionesSociales } from '$lib/server/agrupamientos/analizar.js';
import { construirGrafo } from '$lib/server/agrupamientos/grafo.js';
import { parsePrediccion, compararPrediccion } from '$lib/server/agrupamientos/sintonia.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'ver');
  if (!(await puedeVerEvidenciasDeGabinete(usuarioId, sesion.cursoMoodleId)) || sesion.criterio!=='afinidad') error(403, 'Análisis reservado a gabinete.');

  const roster = nombresVisibles(padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId)));
  const votos = votosActivos(await listarVotos(sesion.id), roster);
  const grafo = construirGrafo(votos, roster, modoDe(sesion));

  const stats = calcularEstadisticas(grafo, votos);
  const analisis = analizarRelacionesSociales(grafo);
  const prediccion = parsePrediccion(sesion.prediccionJson);
  if (prediccion) {
    const activos = new Set(roster.map(a => a.id));
    prediccion.masElegidos = prediccion.masElegidos.filter(id => activos.has(id));
    prediccion.menosElegidos = prediccion.menosElegidos.filter(id => activos.has(id));
  }
  const sintonia = prediccion && analisis ? compararPrediccion(prediccion, analisis, grafo.nombre) : null;

  // Conducta (datos de legajo) — consulta local rápida.
  const conductaMap = await obtenerConducta(sesion.cursoMoodleId, roster.map((u) => u.id));
  const conducta = roster
    .map((u) => ({ id: u.id, nombre: u.nombre, ...conductaMap.get(u.id)! }))
    .filter((c) => c.observacionesCount > 0 || c.faltas > 0 || c.amonestaciones > 0);

  const { id, titulo, cursoNombre, cursoMoodleId } = sesion;
  return { sesion: { id, titulo, cursoNombre, cursoMoodleId }, stats, analisis, conducta, sintonia };
};
