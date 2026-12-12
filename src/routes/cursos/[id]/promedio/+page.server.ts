import { error, fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { clasesAula as clases, criteriosAula as criterios, observaciones as obs, usuarios } from '$lib/server/db/schema.js';
import { accesoAula, asistenciaCurso, conflicto, leerFormulario, numeroFormulario } from '$lib/server/services/registroAula.js';
import { leerSumativas } from '$lib/server/services/sumativas.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import { criterioSchema, leerItems, type Criterio, type Registro } from '$lib/aula/procedimental.js';
import type { Actions, PageServerLoad } from './$types';

const actual = () => Number(hoyDeClase().slice(0, 4));
const valido = (n: number) => Number.isInteger(n) && n >= 2000 && n <= actual();
const clave = (curso: number, docente: number, anio: number) => and(eq(criterios.cursoMoodleId, curso),
  eq(criterios.usuarioId, docente), eq(criterios.anio, anio));

async function autores(acceso: Awaited<ReturnType<typeof accesoAula>>, anio: number) {
  const { curso, usuarioId, edita, gabinete } = acceso;
  const ids = new Set<number>();
  if (edita) ids.add(usuarioId);
  if (gabinete) {
    const [config, planillas] = await Promise.all([
      db.select({ id: criterios.usuarioId }).from(criterios)
        .where(and(eq(criterios.cursoMoodleId, curso.id), eq(criterios.anio, anio))),
      db.selectDistinct({ id: clases.usuarioId }).from(clases)
        .where(and(eq(clases.cursoMoodleId, curso.id), gte(clases.fecha, anio + '-01-01'), lte(clases.fecha, anio + '-12-31')))
    ]);
    for (const autor of [...config, ...planillas]) ids.add(autor.id);
  }
  if (!ids.size) return [];
  return db.select({ id: usuarios.id, nombre: usuarios.nombre }).from(usuarios)
    .where(inArray(usuarios.id, [...ids])).orderBy(usuarios.nombre);
}

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const acceso = await accesoAula(locals.usuario?.usuarioId, Number(params.id));
  const { curso, usuarioId, alumnos: padron, edita } = acceso;
  const anio = Number(url.searchParams.get('anio') ?? actual());
  if (!valido(anio)) error(400, 'Ciclo lectivo inválido.');
  const docentes = await autores(acceso, anio);
  const docente = Number(url.searchParams.get('docente') ?? (edita ? usuarioId : (docentes[0]?.id ?? 0)));
  if (docentes.length ? !docentes.some(d => d.id === docente) : docente !== 0)
    error(403, 'Docente no disponible para este curso.');
  const alumno = Number(url.searchParams.get('alumno') ?? 0);
  const ids = padron.map(a => a.id);
  if (alumno !== 0 && !ids.includes(alumno)) error(404, 'El estudiante no figura en la matrícula.');
  const desde = anio + '-01-01', hasta = anio + '-12-31';
  const [sumativas, [config], registros, asistencia] = await Promise.all([
    leerSumativas(curso.id, ids, { padronCompleto: true }),
    db.select().from(criterios).where(clave(curso.id, docente, anio)).limit(1),
    db.select({
      alumnoId: obs.alumnoMoodleId, fecha: obs.fecha, claseId: obs.claseId, bloque: clases.bloque,
      tareaCompleta: obs.tareaCompleta, participacion: obs.participacion,
      actitud: obs.actitud, celular: obs.celular, llegadaTarde: obs.llegadaTarde, trabajoAulico: obs.trabajoAulico
    }).from(obs).leftJoin(clases, eq(clases.id, obs.claseId))
      .where(and(eq(obs.usuarioId, docente), eq(obs.cursoMoodleId, curso.id), inArray(obs.alumnoMoodleId, ids),
        gte(obs.fecha, desde), lte(obs.fecha, hasta))).orderBy(desc(obs.fecha), desc(clases.bloque)),
    asistenciaCurso(curso.id, desde, hasta)
  ]);
  const editable = edita && docente === usuarioId;
  const criterio: Criterio = config ? {
    desde: config.desde, hasta: config.hasta, peso: config.peso, puntuales: config.puntuales, items: leerItems(config.items)
  } : { desde, hasta, peso: 30, puntuales: false, items: [] };
  const alumnos = padron.map(a => ({ ...a, registros: [] as Registro[], excluidas: 0 }));
  const porId = new Map(alumnos.map(a => [a.id, a]));
  for (const { alumnoId, ...r } of registros) {
    const a = porId.get(alumnoId);
    if (!a || (!editable && !criterio.puntuales && r.claseId === null)) continue;
    if (asistencia.ausentes.has(r.fecha + '/' + alumnoId)) a.excluidas++;
    else a.registros.push(r);
  }
  return { curso, alumnos, docente, docentes, editable, anio, criterio, revision: config?.revision ?? 0,
    sumativas, alumno, guardado: editable && !!config && url.searchParams.get('guardado') === String(config.revision) };
};

const desactualizado = () => fail(409, { mensaje: 'Los criterios se actualizaron en otra ventana. Recargá antes de guardar.' });

export const actions: Actions = {
  default: async ({ locals, params, request }) => {
    const { curso, usuarioId, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
    const form = await request.formData();
    if (numeroFormulario(form, 'docente') !== usuarioId) return fail(403, { mensaje: 'Solo podés editar tu propia ponderación.' });
    const anio = numeroFormulario(form, 'anio');
    const revision = numeroFormulario(form, 'revision');
    const datos = criterioSchema.safeParse(leerFormulario(form, 'criterio'));
    if (!valido(anio) || revision < 0 || !datos.success || Number(datos.data.desde.slice(0, 4)) !== anio)
      return fail(400, { mensaje: 'Revisá el intervalo del ciclo lectivo, los porcentajes y las actividades.' });
    const { items, ...preferencias } = datos.data;
    const condicion = clave(curso.id, usuarioId, anio);
    const [anterior] = await db.select().from(criterios).where(condicion).limit(1);
    if ((anterior?.revision ?? 0) !== revision) return desactualizado();
    const previos = new Set(leerItems(anterior?.items));
    // Una caída temporal de Moodle no debe eliminar ítems ya elegidos. Los nuevos sí se verifican.
    const nuevos = items.filter(id => !previos.has(id));
    if (nuevos.length) {
      const catalogo = await leerSumativas(curso.id, alumnos.map(a => a.id), { padronCompleto: true });
      if (nuevos.some(id => !catalogo.items.some(i => i.id === id)))
        return fail(409, { mensaje: 'No se pudieron validar todas las actividades en Moodle. Revisá el listado antes de guardar.' });
    }
    const valores = { ...preferencias, items: JSON.stringify(items), revision: revision + 1 };
    try {
      if (anterior) {
        const [resultado] = await db.update(criterios).set(valores).where(and(condicion, eq(criterios.revision, revision)));
        if (resultado.affectedRows !== 1) return desactualizado();
      } else {
        await db.insert(criterios).values({ ...valores, usuarioId, cursoMoodleId: curso.id, anio });
      }
    } catch (err) {
      if (conflicto(err)) return desactualizado();
      return fail(503, { mensaje: 'No se pudo guardar la ponderación. Volvé a intentar.' });
    }
    redirect(303, '/cursos/' + curso.id + '/promedio?anio=' + anio + '&docente=' + usuarioId + '&guardado=' + (revision + 1));
  }
};
