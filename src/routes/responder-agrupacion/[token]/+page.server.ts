import { fail } from '@sveltejs/kit';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { agrupamientoEncuestas as e, agrupamientoGrupos as g, agrupamientoSesiones as s } from '$lib/server/db/schema.js';
import { finalizado, hashEncuesta, leerGrupos, respuesta } from '$lib/server/agrupamientos/seguimiento.js';
import { padronActivo } from '$lib/server/agrupamientos/muestra.js';
import { verificarAlumnosDelCurso } from '$lib/server/services/cursos.js';
import type { PageServerLoad, Actions } from './$types';

// Un robot de vista previa o una visita GET sólo recibe la pantalla genérica.
// La clave viaja en el fragmento y se presenta al servidor por POST.
export const load: PageServerLoad = ({ params }) => ({ habilitado: params.token === 'encuesta' });

const noDisponible = () => fail(404, { error: 'Este enlace ya no está disponible. Pedí ayuda a la escuela.' });
const pendiente = (hash: string) => and(eq(e.tokenHash, hash), isNull(e.respondidoAt),
  isNull(e.respuesta), sql`${e.venceAt} > CURRENT_TIMESTAMP`);
const datos = {
  id: e.id, alumno: e.alumnoMoodleId, grupoId: e.grupoId, curso: s.cursoMoodleId,
  sesion: s, grupos: g.gruposJson
};

type Referencia = { alumno: number; grupos: string; sesion: typeof s.$inferSelect };
const autorizada = (r: Referencia | undefined) =>
  r && finalizado(r.sesion) && leerGrupos(r.grupos)?.flat().includes(r.alumno);

export const actions: Actions = {
  default: async ({ request, params }) => {
    if (params.token !== 'encuesta') return noDisponible();
    const fd = await request.formData().catch(() => null);
    const hash = hashEncuesta(fd?.get('clave'));
    if (!hash || !fd) return noDisponible();
    const envio = respuesta.safeParse({ respuesta: fd.get('respuesta'), comentario: fd.get('comentario') ?? '' });
    if (!envio.success) return fail(400, { error: 'Elegí una opción y usá hasta 500 caracteres en el comentario.' });

    try {
      const [ref] = await db.select(datos).from(e).innerJoin(g, eq(g.id, e.grupoId))
        .innerJoin(s, and(eq(s.id, g.sesionId), eq(s.grupoId, g.id))).where(pendiente(hash)).limit(1);
      if (!autorizada(ref)) return noDisponible();
      const vigente = await verificarAlumnosDelCurso(ref.curso, [ref.alumno]);
      if (!vigente) return noDisponible();
      const alumno = vigente.alumnos.map(a => ({ id: a.alumnoMoodleId, fullname: a.alumnoNombre }));
      if (!padronActivo(ref.sesion, alumno).length) return noDisponible();

      const guardado = await db.transaction(async tx => {
        // Volver a validar después de consultar la matrícula. Una renovación, un cambio
        // de grupo o un segundo envío simultáneo nunca debe pisar una respuesta.
        const [actual] = await tx.select(datos).from(e).innerJoin(g, eq(g.id, e.grupoId))
          .innerJoin(s, and(eq(s.id, g.sesionId), eq(s.grupoId, g.id)))
          .where(and(pendiente(hash), eq(e.id, ref.id), eq(e.grupoId, ref.grupoId),
            eq(e.alumnoMoodleId, ref.alumno), eq(s.cursoMoodleId, ref.curso))).for('update');
        if (!autorizada(actual) || !padronActivo(actual.sesion, alumno).length) return false;
        const [resultado] = await tx.update(e).set({ ...envio.data, tokenHash: null, respondidoAt: new Date() })
          .where(and(eq(e.id, ref.id), pendiente(hash)));
        return resultado.affectedRows === 1;
      });
      return guardado ? { ok: true } : noDisponible();
    } catch {
      return fail(503, { error: 'No se pudo confirmar el envío. Volvé a intentar en unos minutos.' });
    }
  }
};
