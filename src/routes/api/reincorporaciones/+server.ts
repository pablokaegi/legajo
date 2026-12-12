import { json } from '@sveltejs/kit';
import { solicitarReincorporaciones, listarReincorporaciones, NuevaReincorporacionSchema } from '$lib/server/services/reincorporaciones.js';
import { puedeGestionarReincorporaciones } from '$lib/server/services/authz.js';
import { paginaEscolar, parametroId } from '$lib/server/services/gestionEscolar.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) return json({ error: 'No autorizado' }, { status: 401 });
  if (!await puedeGestionarReincorporaciones(locals.usuario.usuarioId)) return json({ error: 'Sin permiso.' }, { status: 403 });
  const { lista } = await listarReincorporaciones(locals.usuario.usuarioId, {
    alumnoMoodleId: parametroId(url, 'alumno'), cursoMoodleId: parametroId(url, 'curso'), page: paginaEscolar(url)
  });
  return json(lista);
};

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.usuario) return json({ error: 'No autorizado' }, { status: 401 });
  const usuarioId = locals.usuario.usuarioId;
  if (!await puedeGestionarReincorporaciones(usuarioId)) return json({ error: 'Sin permiso.' }, { status: 403 });
  const parsed = NuevaReincorporacionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Datos inválidos', details: parsed.error.flatten() }, { status: 422 });
  const { alumnoMoodleId, ...datos } = parsed.data;
  const { id } = await solicitarReincorporaciones(usuarioId, { ...datos, alumnos: [{ alumnoMoodleId }] });
  await registrarAccion({ usuarioId, accion: 'solicitar_reincorporacion', tablaDestino: 'reincorporaciones',
    idDestino: id, ip: ipDe(request) });
  return json({ id, estado: 'pendiente' }, { status: 201 });
};
