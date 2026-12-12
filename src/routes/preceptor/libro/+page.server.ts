import { and, desc, eq, inArray } from 'drizzle-orm';
import { error, fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db/index.js';
import { amonestaciones, firmasLibro, usuarios } from '$lib/server/db/schema.js';
import { fichaPreceptor, comprobarAsiento, idValido } from '$lib/server/services/fichaPreceptor.js';
import { huellaAsiento, validarFirma } from '$lib/server/services/constancia.js';
import type { PageServerLoad, Actions } from './$types';

const enFicha = (curso: number, alumno: number) =>
  and(eq(amonestaciones.cursoMoodleId, curso), eq(amonestaciones.alumnoMoodleId, alumno));
const fechaHora = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Cordoba', dateStyle: 'short', timeStyle: 'short'
});

export const load: PageServerLoad = async ({ locals, url }) => {
  const ficha = await fichaPreceptor(locals.usuario?.usuarioId, url);
  const { alumno, curso } = ficha;
  const asiento = url.searchParams.get('asiento');
  const unico = asiento !== null ? idValido(asiento) : null;
  const lista = alumno && curso ? await db.select().from(amonestaciones).where(and(
    enFicha(curso.id, alumno.id), unico ? eq(amonestaciones.id, unico) : undefined
  )).orderBy(desc(amonestaciones.fecha), desc(amonestaciones.id)) : [];
  if (unico && !lista.length) error(404, 'Asiento no disponible en esta ficha.');
  const firmas = lista.length ? await db.select({
    asiento: firmasLibro.amonestacionId, parte: firmasLibro.parte, folio: firmasLibro.folio,
    fecha: firmasLibro.creado, agente: usuarios.nombre, huella: firmasLibro.huella
  }).from(firmasLibro).innerJoin(usuarios, eq(usuarios.id, firmasLibro.registradoPor))
    .where(inArray(firmasLibro.amonestacionId, lista.map(a => a.id))) : [];
  const registros = lista.map(a => {
    const huella = huellaAsiento(a);
    const constancias = firmas.filter(f => f.asiento === a.id);
    return {
      id: a.id, fecha: a.fecha, motivo: a.motivo, gravedad: a.gravedad, acciones: a.accionesSugeridas,
      huella, cambio: constancias.some(f => f.huella !== huella),
      firmas: constancias.map(f => ({ parte: f.parte, folio: f.folio, agente: f.agente, fecha: fechaHora.format(f.fecha) }))
    };
  });
  return { ficha, registros, unico, registrado: url.searchParams.get('registrado') === '1' && unico && firmas.length > 0 };
};

export const actions: Actions = {
  firmar: async ({ locals, url, request }) => {
    const usuario = locals.usuario;
    if (!usuario) redirect(303, '/auth');
    const curso = idValido(url.searchParams.get('curso'));
    const alumno = idValido(url.searchParams.get('alumno'));
    const id = idValido(url.searchParams.get('asiento'));
    await comprobarAsiento(usuario.usuarioId, curso, alumno);
    const datos = await request.formData();
    const problema = await db.transaction(async tx => {
      const [registro] = await tx.select().from(amonestaciones)
        .where(and(eq(amonestaciones.id, id), enFicha(curso, alumno))).for('update');
      if (!registro) error(404, 'Revisá el curso y el asiento.');
      const previas = await tx.select({ parte: firmasLibro.parte, huella: firmasLibro.huella })
        .from(firmasLibro).where(eq(firmasLibro.amonestacionId, id)).for('update');
      const huella = huellaAsiento(registro);
      const firma = validarFirma(datos, huella, previas);
      if (firma.error) return firma.error;
      await tx.insert(firmasLibro).values({ amonestacionId: id, parte: firma.parte, registradoPor: usuario.usuarioId,
        folio: firma.folio, huella });
      return null;
    });
    if (problema) return fail(400, { error: problema });
    redirect(303, '/preceptor/libro?curso=' + curso + '&alumno=' + alumno + '&asiento=' + id + '&registrado=1');
  }
};
