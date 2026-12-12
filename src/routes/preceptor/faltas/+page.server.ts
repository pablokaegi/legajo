import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect } from '@sveltejs/kit';
import { listarFaltasConAlumnos } from '$lib/server/services/faltas.js';
import { alcancePreceptoria } from '$lib/server/services/authz.js';
import { listarAlumnosDeCurso } from '$lib/server/services/cursos.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);

  const page   = parseInt(url.searchParams.get('page')   ?? '1', 10);
  const curso  = url.searchParams.get('curso')  ?? undefined;
  const alumno = url.searchParams.get('alumno') ?? undefined;

  const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
  const faltas = await listarFaltasConAlumnos({
    page,
    cursosPermitidos,
    cursoQ:  curso  ? curso.trim()  : undefined,
    alumnoQ: alumno ? alumno.trim() : undefined
  });

  // Una lectura por curso de esta página, sin reutilizar nombres entre cursos.
  const ids = [...new Set(faltas.map(f => f.cursoMoodleId))].filter(id =>
    Number.isSafeInteger(id) && id > 0 && (cursosPermitidos === null || cursosPermitidos.includes(id)));
  const nombres = new Map<number, Map<number, string>>();
  for (let i = 0; i < ids.length; i += 4) {
    await Promise.all(ids.slice(i, i + 4).map(async id => {
      const alumnos = await listarAlumnosDeCurso(id).catch(() => []);
      nombres.set(id, new Map(alumnos.map(a => [a.id, a.fullname.trim()])));
    }));
  }
  const lista = faltas.map(f => ({
    ...f,
    alumnos: f.alumnos.map(a => {
      const actual = nombres.get(f.cursoMoodleId)?.get(a.alumnoMoodleId);
      // Se conserva el dato original en el registro autorizado si no hay padrón o hubo una baja.
      return { alumnoNombre: actual || a.alumnoNombre, historico: !actual };
    })
  }));
  return { lista, page, cursoQ: curso ?? '', alumnoQ: alumno ?? '' };
};
