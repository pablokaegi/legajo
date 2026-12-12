import { error, fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { clasesAula as clases, observaciones as obs } from '$lib/server/db/schema.js';
import { accesoAula, asistenciaCurso, conflicto, leerFormulario, numeroFormulario } from '$lib/server/services/registroAula.js';
import { fechaDeClaseValida, hoyDeClase } from '$lib/informes/fecha.js';
import { campos, esquemaPlan, validarPlan, type Plan } from '$lib/aula/procedimental.js';
import type { Actions, PageServerLoad } from './$types';

function clave(usuarioId: number, cursoId: number, fecha: string, bloque: number) {
  return and(eq(clases.usuarioId, usuarioId), eq(clases.cursoMoodleId, cursoId),
    eq(clases.fecha, fecha), eq(clases.bloque, bloque));
}

async function presentes(cursoId: number, alumnos: { id: number; nombre: string }[], fecha: string, bloque: number) {
  const { ausentes, tarde } = await asistenciaCurso(cursoId, fecha, fecha);
  return alumnos.map(a => ({ ...a, ausente: ausentes.has(fecha + '/' + a.id), tarde: bloque === 1 && tarde.has(fecha + '/' + a.id) }));
}

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const { usuarioId, curso, alumnos: padron } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
  const hoy = hoyDeClase();
  const fecha = url.searchParams.get('fecha') ?? hoy;
  const bloque = Number(url.searchParams.get('bloque') ?? 1);
  if (!fechaDeClaseValida(fecha) || !Number.isInteger(bloque) || bloque < 1 || bloque > 8)
    error(400, 'Elegí una fecha hasta hoy y un bloque del 1 al 8.');

  const [alumnos, [clase], recientes] = await Promise.all([
    presentes(curso.id, padron, fecha, bloque),
    db.select().from(clases).where(clave(usuarioId, curso.id, fecha, bloque)).limit(1),
    db.select({ fecha: clases.fecha, bloque: clases.bloque }).from(clases)
      .where(and(eq(clases.usuarioId, usuarioId), eq(clases.cursoMoodleId, curso.id)))
      .orderBy(desc(clases.fecha), desc(clases.bloque)).limit(6)
  ]);
  const grupo = new Set(url.searchParams.get('alumnos')?.split(',').map(Number));
  const inicial = alumnos.filter(a => grupo.has(a.id) && !a.ausente).map(a => a.id);
  let existente: Plan | null = null;
  if (clase) {
    const activos = new Set(clase.activos.split(','));
    const registros = await db.select().from(obs).where(and(eq(obs.claseId, clase.id),
      eq(obs.usuarioId, usuarioId), eq(obs.cursoMoodleId, curso.id), inArray(obs.alumnoMoodleId, alumnos.map(a => a.id))));
    existente = {
      activos: campos.filter(c => activos.has(c)),
      filas: registros.map(o => ({
        id: o.alumnoMoodleId, incluir: true, conducta: o.actitud, tarea: o.tareaCompleta,
        participacion: o.participacion, trabajo: o.trabajoAulico, celular: o.celular, tarde: o.llegadaTarde
      }))
    };
  }
  return { curso, alumnos, hoy, fecha, bloque, inicial, existente, recientes, revision: clase?.revision ?? 0,
    guardado: !!clase && url.searchParams.get('guardado') === String(clase.revision) };
};

const desactualizada = () => fail(409, { mensaje: 'La planilla cambió en otra ventana. Recargá para revisar la última versión.' });

export const actions: Actions = {
  default: async ({ locals, params, request }) => {
    const { usuarioId, curso, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
    const form = await request.formData();
    const fecha = String(form.get('fecha'));
    const bloque = numeroFormulario(form, 'bloque');
    const revision = numeroFormulario(form, 'revision');
    const datos = esquemaPlan.safeParse(leerFormulario(form, 'plan'));
    if (form.get('confirmar') !== 'si' || revision < 0 || !fechaDeClaseValida(fecha) ||
        bloque < 1 || bloque > 8 || !datos.success)
      return fail(400, { mensaje: 'Revisá la fecha, el bloque y los criterios antes de confirmar.' });
    const { filas, activos } = datos.data;
    const mensaje = validarPlan(datos.data, await presentes(curso.id, alumnos, fecha, bloque));
    if (mensaje) return fail(409, { mensaje });
    const nombres = new Map(alumnos.map(a => [a.id, a.nombre]));
    const valores = { usuarioId, cursoMoodleId: curso.id, fecha, bloque, activos: activos.join(','), revision: revision + 1 };
    try {
      const guardada = await db.transaction(async tx => {
        const [anterior] = await tx.select().from(clases).where(clave(usuarioId, curso.id, fecha, bloque)).for('update');
        if ((anterior?.revision ?? 0) !== revision) return false;
        const claseId = anterior?.id ?? (await tx.insert(clases).values(valores))[0].insertId;
        if (anterior) {
          await tx.update(clases).set({ ...valores, actualizado: new Date() }).where(eq(clases.id, claseId));
          // Sólo se retiran filas de esta clase desmarcadas en la revisión. Se conservan las bajas de matrícula.
          const fuera = filas.filter(f => !f.incluir).map(f => f.id);
          if (fuera.length) await tx.delete(obs).where(and(eq(obs.claseId, claseId), eq(obs.usuarioId, usuarioId),
            eq(obs.cursoMoodleId, curso.id), inArray(obs.alumnoMoodleId, fuera)));
        }
        const rows = filas.filter(f => f.incluir).map(f => ({
          usuarioId, cursoMoodleId: curso.id, cursoNombre: curso.nombre, fecha, claseId,
          alumnoMoodleId: f.id, alumnoNombre: nombres.get(f.id)!, actitud: f.conducta, tareaCompleta: f.tarea,
          participacion: f.participacion, celular: f.celular, llegadaTarde: f.tarde, trabajoAulico: f.trabajo
        }));
        await tx.insert(obs).values(rows).onDuplicateKeyUpdate({ set: {
          actitud: sql`VALUES(actitud)`, tareaCompleta: sql`VALUES(tarea_completa)`,
          participacion: sql`VALUES(participacion)`, celular: sql`VALUES(celular)`,
          llegadaTarde: sql`VALUES(llegada_tarde)`, trabajoAulico: sql`VALUES(trabajo_aulico)`
        } });
        return true;
      });
      if (!guardada) return desactualizada();
    } catch (err) {
      if (conflicto(err)) return desactualizada();
      return fail(503, { mensaje: 'No se pudo guardar la clase. Revisá la conexión y volvé a intentar.' });
    }
    redirect(303, '/cursos/' + curso.id + '/clase?fecha=' + fecha + '&bloque=' + bloque + '&guardado=' + (revision + 1));
  }
};
