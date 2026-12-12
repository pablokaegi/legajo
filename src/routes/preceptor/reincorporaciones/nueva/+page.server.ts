import { redirect, fail } from '@sveltejs/kit';
import { preseleccionGestion, exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { SolicitudesSchema, solicitarReincorporaciones } from '$lib/server/services/reincorporaciones.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) redirect(303, '/auth');
  return preseleccionGestion(locals.usuario.usuarioId, url);
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuarioId = locals.usuario.usuarioId;
    await exigirGestion(usuarioId);
    const form = await request.formData();
    let alumnos: unknown;
    try { alumnos = JSON.parse(String(form.get('alumnos') ?? '[]')); }
    catch { return fail(400, { error: 'Selección inválida.' }); }

    const parsed = SolicitudesSchema.safeParse({
      cursoMoodleId: Number(form.get('cursoMoodleId')),
      alumnos,
      fechaReincorporacion: String(form.get('fechaReincorporacion') ?? ''),
      observaciones: String(form.get('observaciones') ?? '').trim() || undefined,
      documentoUrl: String(form.get('documentoUrl') ?? '').trim() || undefined,
      linkedFaltaId: form.get('linkedFaltaId') ? Number(form.get('linkedFaltaId')) : undefined
    });
    if (!parsed.success) {
      return fail(422, { error: 'Revisá el curso, los estudiantes, la fecha y el enlace de respaldo HTTPS.' });
    }

    const { id, total } = await solicitarReincorporaciones(usuarioId, parsed.data);
    await registrarAccion({
      usuarioId, accion: 'solicitar_reincorporacion', tablaDestino: 'reincorporaciones',
      idDestino: id, payload: { total }, ip: ipDe(request)
    });
    redirect(303, '/preceptor/reincorporaciones');
  }
};
