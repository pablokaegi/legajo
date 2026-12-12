import { exigirGestion, padronesDeGestion, paginaEscolar, verificarVinculados } from '$lib/server/services/gestionEscolar.js';
import { redirect, fail } from '@sveltejs/kit';
import { confirmarFalta, listarFaltasConAlumnos, obtenerFaltaConAlumnos } from '$lib/server/services/faltas.js';
import { alcancePreceptoria, puedeGestionarPreceptoriaCurso } from '$lib/server/services/authz.js';
import { idEscolar } from '$lib/server/services/reglasPreceptoria.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);
  const page = paginaEscolar(url);
  const cursoQ = url.searchParams.get('curso')?.trim().slice(0, 200) ?? '';
  const alumnoQ = url.searchParams.get('alumno')?.trim().slice(0, 200) ?? '';
  const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
  const faltas = await listarFaltasConAlumnos({
    page, cursosPermitidos, cursosInternos: cursosPermitidos, cursoQ, alumnoQ
  });

  const nombres = await padronesDeGestion(faltas.map(f => f.cursoMoodleId));
  const lista = faltas.flatMap(f => {
    const alumnos = f.alumnos.map(a => {
      const actual = nombres.get(f.cursoMoodleId)?.get(a.alumnoMoodleId);
      return { alumnoNombre: actual || a.alumnoNombre, historico: !actual };
    });
    const vigente = alumnos.length > 0 && alumnos.every(a => !a.historico);
    if (cursosPermitidos && !vigente) return [];
    return [{ ...f, alumnos, vigente }];
  });
  return { lista, page, cursoQ, alumnoQ, hayMas: faltas.length === 20 };
};

export const actions: Actions = {
  confirmar: async ({ request, locals }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuarioId = locals.usuario.usuarioId;
    await exigirGestion(usuarioId);
    const form = await request.formData();
    const id = idEscolar(String(form.get('id') ?? ''));
    if (!id) return fail(400, { error: 'Registro inválido.' });
    const falta = await obtenerFaltaConAlumnos(id);
    if (!falta?.alumnos.length || !await puedeGestionarPreceptoriaCurso(usuarioId, falta.cursoMoodleId)) {
      return fail(404, { error: 'Registro no disponible.' });
    }
    await verificarVinculados(usuarioId, falta.alumnos.map(a => a.alumnoMoodleId), falta.cursoMoodleId);
    if (!await confirmarFalta(id, falta.cursoMoodleId)) {
      return fail(409, { error: 'La falta ya no está pendiente de confirmación.' });
    }
    await registrarAccion({ usuarioId, accion: 'confirmar_falta', tablaDestino: 'faltas',
      idDestino: id, ip: ipDe(request) });
    return { ok: 'Falta confirmada. Se conservó la visibilidad elegida al registrarla.' };
  }
};
