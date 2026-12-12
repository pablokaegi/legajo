import { error, fail } from '@sveltejs/kit';
import { and, desc, eq, isNull, isNotNull, lt, or, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { agrupamientoEncuestas as e, agrupamientoGrupos as g, agrupamientoSesiones as s } from '$lib/server/db/schema.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import { nombresVisibles, padronActivo } from '$lib/server/agrupamientos/muestra.js';
import { listarVotos, puedeGestionarSesion } from '$lib/server/services/agrupamientos.js';
import { puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { matriculaComprobada } from '$lib/server/services/perfilAlumnos.js';
import {
  detalleReservado, evaluacionAdulta, finalizado, leerGrupos, nuevaEncuesta, participantes
} from '$lib/server/agrupamientos/seguimiento.js';
import type { PageServerLoad, Actions, RequestEvent } from './$types';

async function acceso({ locals, params }: Pick<RequestEvent, 'locals' | 'params'>) {
  const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, 'ver');
  const [reservado, gestion] = await Promise.all([
    puedeVerEvidenciasDeGabinete(usuarioId, sesion.cursoMoodleId),
    puedeGestionarSesion(usuarioId, sesion)
  ]);
  if (!reservado && !gestion) error(403, 'No tenés permiso para hacer el seguimiento de esta agrupación.');
  const padron = nombresVisibles(padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId)));
  return { sesion, reservado, padron };
}

const vigente = sql<number>`(${e.tokenHash} IS NOT NULL AND ${e.venceAt} > CURRENT_TIMESTAMP)`;

export const load: PageServerLoad = async event => {
  const { sesion, reservado, padron } = await acceso(event);
  event.setHeaders({ 'cache-control': 'private, no-store' });
  const { id, cursoMoodleId, grupoId, titulo, tipo, fecha, hasta, cursoNombre, criterio, modoVoto } = sesion;
  const [oficial] = grupoId ? await db.select({
    grupos: g.gruposJson, evaluado: sql<number>`(${g.evaluacion} IS NOT NULL)`
  }).from(g).where(and(eq(g.sesionId, id), eq(g.id, grupoId))) : [];
  const grupos = oficial ? leerGrupos(oficial.grupos) : null;
  if (grupoId && !grupos) error(409, 'No se pudo verificar el grupo oficial.');
  const estados = grupoId ? await db.select({
    alumnoMoodleId: e.alumnoMoodleId, respondidoAt: e.respondidoAt, vigente
  }).from(e).where(eq(e.grupoId, grupoId)) : [];
  const filas = participantes(grupos ?? [], padron, estados.map(f => ({
    alumnoMoodleId: f.alumnoMoodleId, respondio: !!f.respondidoAt, vigente: Number(f.vigente) === 1
  })));
  const comunes = {
    id, grupoId, titulo, tipo, fecha, hasta, cursoNombre, filas, evaluado: !!Number(oficial?.evaluado),
    fin: finalizado(sesion)
  };

  // El rol de gestión sólo conoce asignaciones y avance. No consultar respuestas
  // individuales, comentarios, votos o historial para estas cuentas.
  if (!reservado) return { ...comunes, privado: null };
  const [votos, historia, devoluciones, adulto] = await Promise.all([
    listarVotos(id),
    db.select({ titulo: s.titulo, fecha: s.fecha, tipo: s.tipo, gruposJson: g.gruposJson })
      .from(s).innerJoin(g, and(eq(s.grupoId, g.id), eq(g.sesionId, s.id)))
      .where(and(eq(s.cursoMoodleId, cursoMoodleId), eq(s.estado, 'cerrada'),
        or(lt(s.fecha, fecha), and(eq(s.fecha, fecha), lt(s.id, id)))))
      .orderBy(desc(s.fecha), desc(s.id)),
    grupoId ? db.select({ alumnoMoodleId: e.alumnoMoodleId, respuesta: e.respuesta, comentario: e.comentario })
      .from(e).where(and(eq(e.grupoId, grupoId), isNotNull(e.respondidoAt))) : [],
    grupoId ? db.select({ evaluacion: g.evaluacion, nota: g.evaluacionNota })
      .from(g).where(and(eq(g.sesionId, id), eq(g.id, grupoId))) : []
  ]);
  return {
    ...comunes,
    privado: {
      criterio, modoVoto, padron, adulto: adulto[0] ?? null,
      detalle: detalleReservado(padron, votos, historia, devoluciones)
    }
  };
};

const desactualizado = () => fail(409, { error: 'La agrupación o la encuesta cambió. Actualizá la página antes de continuar.' });

async function gestionar(event: RequestEvent, accion: 'generar' | 'revocar' | 'evaluar') {
  const { sesion, reservado, padron } = await acceso(event);
  const fd = await event.request.formData();
  const grupoId = sesion.grupoId;
  if (!grupoId || String(grupoId) !== fd.get('grupoId') || !finalizado(sesion)) return desactualizado();
  const alumno = Number(fd.get('alumno'));
  if (accion !== 'evaluar' && !padron.some(a => a.id === alumno)) return fail(400, { error: 'Matrícula no disponible.' });
  const evaluacion = evaluacionAdulta.safeParse({ evaluacion: fd.get('evaluacion'), nota: fd.get('nota') ?? '' });
  if (accion === 'evaluar' && !evaluacion.success) return fail(400, { error: 'Elegí una valoración y usá hasta 1000 caracteres.' });

  try {
    return await db.transaction(async tx => {
      const [actual] = await tx.select({
        grupoId: s.grupoId, estado: s.estado, hasta: s.hasta, finalizado: s.finalizado, grupos: g.gruposJson,
        padronJson: s.padronJson, divisionId: s.divisionId,
        evaluado: sql<number>`(${g.evaluacion} IS NOT NULL)`
      }).from(s).innerJoin(g, and(eq(g.id, s.grupoId), eq(g.sesionId, s.id)))
        .where(and(eq(s.id, sesion.id), eq(s.cursoMoodleId, sesion.cursoMoodleId),
          eq(s.createdBy, sesion.createdBy), eq(g.id, grupoId))).for('update');
      if (!actual || !finalizado(actual) || actual.padronJson !== sesion.padronJson ||
          actual.divisionId !== sesion.divisionId) return desactualizado();
      const ids = leerGrupos(actual.grupos)?.flat();
      if (!ids || !padron.some(a => ids.includes(a.id))) return desactualizado();

      if (accion === 'evaluar') {
        // Un gestor puede aportar la primera valoración sin acceder a una nota previa.
        if (!evaluacion.success || (!reservado && Number(actual.evaluado))) return desactualizado();
        await tx.update(g).set({
          evaluacion: evaluacion.data.evaluacion, evaluacionNota: evaluacion.data.nota, evaluadoAt: new Date()
        }).where(and(eq(g.id, grupoId), eq(g.sesionId, sesion.id)));
        return { mensaje: 'Valoración del equipo guardada.' };
      }

      if (!ids.includes(alumno)) return desactualizado();
      const destino = and(eq(e.grupoId, grupoId), eq(e.alumnoMoodleId, alumno));
      const [previa] = await tx.select({ respondidoAt: e.respondidoAt, vigente }).from(e)
        .where(destino).for('update');
      if (previa?.respondidoAt) return desactualizado();
      const libre = and(destino, isNull(e.respondidoAt), isNull(e.respuesta));
      if (accion === 'revocar') {
        if (!Number(previa?.vigente)) return desactualizado();
        await tx.update(e).set({ tokenHash: null }).where(libre);
        return { mensaje: 'Enlace desactivado.' };
      }
      if (Number(previa?.vigente) && fd.get('renovar') !== 'si') return desactualizado();
      const { clave, tokenHash } = nuevaEncuesta();
      const valores = { tokenHash, venceAt: sql`DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 7 DAY)` };
      if (previa) {
        const [cambio] = await tx.update(e).set(valores).where(libre);
        if (!cambio.affectedRows) return desactualizado();
      } else {
        await tx.insert(e).values({ ...valores, grupoId, alumnoMoodleId: alumno });
      }
      return { clave, alumno };
    });
  } catch {
    return fail(503, { error: 'No se pudo confirmar la operación. Actualizá la página.' });
  }
}

export const actions: Actions = {
  generar: event => gestionar(event, 'generar'),
  revocar: event => gestionar(event, 'revocar'),
  evaluar: event => gestionar(event, 'evaluar')
};
