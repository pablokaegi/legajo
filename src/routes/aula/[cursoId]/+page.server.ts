import { error } from '@sveltejs/kit';
import { listarCursos, listarAlumnosDeCurso } from '$lib/server/services/cursos.js';
import { aulaDe, parseBancos, votacionDeBancos } from '$lib/server/services/aula.js';
import { obtenerSesion, puedeVerSesion } from '$lib/server/services/agrupamientos.js';
import { exigirStaff } from '$lib/server/agrupamientos/acceso.js';
import { puedeEvaluarCurso, puedeGestionarPreceptoriaCurso, puedeVerCurso } from '$lib/server/services/authz.js';
import type { PageServerLoad } from './$types';

// Solo consulta. Las modificaciones del plano común pasan por Agrupamientos.
export const load: PageServerLoad = async ({ locals, params, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const uid = await exigirStaff(locals.usuario);
  const cursoId = Number(params.cursoId);
  if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, 'Curso inválido.');
  if (!(await puedeVerCurso(uid, cursoId))) error(403, 'No tenés acceso a este curso.');

  const [{ division, plano }, cursos, alumnos, preceptoria, docente] = await Promise.all([
    aulaDe(cursoId),
    listarCursos(true).catch(() => error(503, 'No se pudo consultar el catálogo de Moodle.')),
    listarAlumnosDeCurso(cursoId).catch(() => error(503, 'No se pudo verificar la matrícula de Moodle.')),
    puedeGestionarPreceptoriaCurso(uid, cursoId),
    puedeEvaluarCurso(uid, cursoId)
  ]);
  const curso = cursos.find(c => c.id === cursoId);
  if (!curso) error(404, 'El curso no está disponible.');
  const padron = alumnos.map(a => ({ id: a.id, nombre: a.fullname }));
  const bancos = plano ? parseBancos(plano.bancosJson, padron) : [];
  const ubicados = new Set(bancos.flat().map(a => a?.id));
  const sesion = plano ? await obtenerSesion(plano.sesionId) : division ? await votacionDeBancos(division) : null;
  const ver = sesion && sesion.hasta && !sesion.finalizado && await puedeVerSesion(uid, sesion)
    ? { id: sesion.id, hasta: sesion.hasta } : null;

  return {
    cursoId,
    cursoNombre: curso.displayname || curso.fullname,
    division: division?.nombre ?? null,
    crear: docente || preceptoria,
    sesion: ver,
    total: padron.length,
    sinUbicar: bancos.length ? padron.filter(a => !ubicados.has(a.id)) : [],
    actual: plano && plano.hasta ? {
      fecha: plano.fecha, hasta: plano.hasta, columnas: plano.columnas, bancos
    } : null
  };
};
