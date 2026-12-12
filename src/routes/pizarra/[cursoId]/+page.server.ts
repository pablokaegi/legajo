import { error } from '@sveltejs/kit';
import { and, eq, gte, inArray, lte } from 'drizzle-orm';
import { hoyDeClase } from '$lib/informes/fecha.js';
import { db } from '$lib/server/db/index.js';
import { scrumEquipos as e, agrupamientoSesiones as s } from '$lib/server/db/schema.js';
import { paraPizarra } from '$lib/server/agrupamientos/pizarra.js';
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

  // La selección de la URL nunca concede acceso. Solo se consultan roles
  // vigentes de las distribuciones ya autorizadas para este docente y materia.
  const hoy = hoyDeClase();
  const roles = agrupaciones.length ? await db.select({
    grupoId: e.grupoId, equipo: e.equipo, nombre: e.nombre, lider: e.lider, referente: e.referente
  }).from(e).innerJoin(s, eq(s.grupoId, e.grupoId)).where(and(
    inArray(e.grupoId, agrupaciones.map(a => a.id)),
    eq(s.cursoMoodleId, cursoId), eq(s.tipo, 'trabajo'), eq(s.estado, 'cerrada'), eq(s.finalizado, false),
    lte(s.fecha, hoy), gte(s.hasta, hoy), lte(e.desde, hoy), gte(e.hasta, hoy)
  )) : [];
  return {
    cursoId,
    cursoNombre: curso.displayname || curso.fullname,
    roster,
    plano: plano && plano.hasta && bancos.length
      ? { nombre: 'Plano del aula', columnas: plano.columnas, bancos, hasta: plano.hasta } : null,
    agrupaciones: paraPizarra(agrupaciones, roster, roles),
    azar,
    azarTamano: azar ? n : null
  };
};
