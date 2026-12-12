import { error } from '@sveltejs/kit';
import { listarCursos, listarAlumnosDeCurso } from '$lib/server/services/cursos.js';
import { agrupacionesDelCurso } from '$lib/server/services/agrupamientos.js';
import { planoVigente, parseBancos, restriccionesDeTrabajo } from '$lib/server/services/aula.js';
import { puedeVerCurso, veTodasLasSesionesDeCurso } from '$lib/server/services/authz.js';
import { exigirStaff } from '$lib/server/agrupamientos/acceso.js';
import { distribuir } from '$lib/server/agrupamientos/distribuir.js';
import type { AlumnoRef } from '$lib/server/agrupamientos/tipos.js';
import type { PageServerLoad } from './$types';

// Solo se proyectan nombres de la matrícula vigente, grupos, roles y plano.
// Las calificaciones, los bloqueos y los criterios no viajan al navegador.
export const load: PageServerLoad = async ({ locals, params, url, setHeaders, depends }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  depends('app:pizarra');
  const usuarioId = await exigirStaff(locals.usuario);
  const cursoId = Number(params.cursoId);
  if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, 'Curso inválido.');
  if (!(await puedeVerCurso(usuarioId, cursoId))) error(403, 'No tenés acceso a este curso.');

  const [rosterMoodle, cursos, verTodas] = await Promise.all([
    listarAlumnosDeCurso(cursoId).catch(() => error(503, 'No se pudo verificar la matrícula de Moodle.')),
    listarCursos(true).catch(() => error(503, 'No se pudo consultar el catálogo de Moodle.')),
    veTodasLasSesionesDeCurso(usuarioId, cursoId)
  ]);
  const curso = cursos.find(c => c.id === cursoId);
  if (!curso) error(404, 'Curso no disponible.');
  const roster: AlumnoRef[] = rosterMoodle
    .map(u => ({ id: u.id, nombre: u.fullname }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  const [plano, agrupaciones] = await Promise.all([
    planoVigente(cursoId),
    agrupacionesDelCurso(cursoId, { usuarioId, verTodas })
  ]);
  const bancos = plano ? parseBancos(plano.bancosJson, roster) : [];

  // El sorteo rápido solo considera restricciones de trabajo de esta materia.
  // Las sesiones de bancos y las vencidas no intervienen en esta distribución.
  const n = Number(url.searchParams.get('azar'));
  let azar: AlumnoRef[][] | null = null;
  if (Number.isInteger(n) && n >= 2 && n <= 10 && roster.length > 1) {
    const votos = await restriccionesDeTrabajo(cursoId, usuarioId, verTodas);
    const semilla = Number(url.searchParams.get('semilla') ?? NaN);
    azar = distribuir(roster, votos, { tipo: 'trabajo', criterio: 'azar', tamano: n,
      semilla: Number.isSafeInteger(semilla) ? semilla : undefined });
  }

  const actuales = new Map(roster.map(a => [a.id, a]));
  return {
    cursoId,
    cursoNombre: curso.displayname || curso.fullname,
    roster,
    plano: plano && plano.hasta && bancos.length
      ? { nombre: 'Plano del aula', columnas: plano.columnas, bancos, hasta: plano.hasta } : null,
    agrupaciones: agrupaciones.map(a => ({
      id: a.id, nombre: a.nombre, modo: 'trabajo', sesion: a.sesion,
      grupos: a.grupos.map(grupo => grupo.flatMap(m => {
        const alumno = actuales.get(m.id);
        return alumno ? [{ ...alumno, rol: m.rol }] : [];
      })).filter(grupo => grupo.length > 0)
    })).filter(a => a.grupos.length > 0),
    azar,
    azarTamano: azar ? n : null
  };
};
