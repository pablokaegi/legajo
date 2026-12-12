import { redirect, fail } from '@sveltejs/kit';
import { listarCursos } from '$lib/server/services/cursos.js';
import { esDirectivoOAdmin } from '$lib/server/services/authz.js';
import { exigirGestion, paginaEscolar } from '$lib/server/services/gestionEscolar.js';
import { idEscolar } from '$lib/server/services/reglasPreceptoria.js';
import { autorizarReincorporacion, listarReincorporaciones, ResolucionSchema } from '$lib/server/services/reincorporaciones.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  const usuarioId = locals.usuario.usuarioId;
  await exigirGestion(usuarioId);
  const page = paginaEscolar(url);
  const alumnoQ = url.searchParams.get('alumno')?.trim().slice(0, 200) || '';
  const [{ lista, hayMas }, cursos, puedeAutorizar] = await Promise.all([
    listarReincorporaciones(usuarioId, { page, alumnoQ }),
    listarCursos().catch(() => []),
    esDirectivoOAdmin(usuarioId)
  ]);
  const nombres = new Map(cursos.map(c => [c.id, c.displayname || c.fullname]));
  return {
    lista: lista.map(r => ({
      ...r,
      cursoNombre: r.cursoMoodleId ? nombres.get(r.cursoMoodleId) ?? 'Curso ' + r.cursoMoodleId : 'Histórico sin curso'
    })),
    page, alumnoQ, hayMas, puedeAutorizar
  };
};

export const actions: Actions = {
  autorizar: async ({ request, locals }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuarioId = locals.usuario.usuarioId;
    if (!await esDirectivoOAdmin(usuarioId)) return fail(403, { error: 'Solo Dirección puede confirmar.' });
    const form = await request.formData();
    const id = idEscolar(String(form.get('id') ?? ''));
    const resolucion = ResolucionSchema.safeParse(form.get('resolucion'));
    if (!id || !resolucion.success) return fail(400, { error: 'Indicá la referencia de la decisión de Dirección.' });
    if (!await autorizarReincorporacion(usuarioId, id, resolucion.data)) {
      return fail(409, { error: 'La solicitud ya no está pendiente. Revisá el listado.' });
    }
    await registrarAccion({ usuarioId, accion: 'autorizar_reincorporacion', tablaDestino: 'reincorporaciones',
      idDestino: id, ip: ipDe(request) });
    return { ok: 'Reincorporación confirmada.' };
  }
};
