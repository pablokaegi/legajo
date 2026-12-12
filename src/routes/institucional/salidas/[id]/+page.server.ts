import { redirect, fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { salidas } from '$lib/server/db/schema.js';
import { cambioPermitido, identificador } from '$lib/salidas.js';
import { agregarAutorizaciones, cursosDeSalidas, datosSalida, prepararEntrega, registroSalida, salidaGestion } from '$lib/server/services/salidas.js';
import { hoyCordoba } from '../../../preceptor/fecha.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  if (!locals.usuario) redirect(303, '/auth');
  setHeaders({ 'cache-control': 'private, no-store' });
  const { salida, ...registro } = await registroSalida(locals.usuario.usuarioId, params.id);
  const imprimir = url.searchParams.has('imprimir');
  return { salida, ...registro, imprimir, hoy: hoyCordoba() };
};

export const actions: Actions = {
  editar: async ({ request, locals, params }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const s = await salidaGestion(locals.usuario.usuarioId, params.id);
    if (!s.cursoMoodleId || s.estado !== 'borrador') return fail(409, { error: 'Solo se pueden editar borradores con curso.' });
    const campos = datosSalida.safeParse(Object.fromEntries(await request.formData()));
    if (!campos.success) return fail(400, { error: 'Revisá los datos y la fecha de la salida.' });
    const [result] = await db.update(salidas).set({ ...campos.data, updatedAt: new Date() })
      .where(and(eq(salidas.id, s.id), eq(salidas.estado, 'borrador')));
    if (!result.affectedRows) return fail(409, { error: 'La salida cambió. Actualizá la página.' });
    redirect(303, '/institucional/salidas/' + s.id);
  },

  estado: async ({ request, locals, params }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuario = locals.usuario.usuarioId;
    const s = await salidaGestion(usuario, params.id);
    const fd = await request.formData();
    const estado = String(fd.get('estado'));
    if (!s.cursoMoodleId || !cambioPermitido(s.estado, estado) || fd.get('confirmar') !== '1') {
      return fail(400, { error: 'Confirmá el cambio de estado.' });
    }
    if (estado === 'aprobado' && (s.fecha < hoyCordoba() || !(await cursosDeSalidas(usuario)).some(c => c.id === s.cursoMoodleId))) {
      return fail(409, { error: 'Revisá el curso y la fecha antes de aprobar.' });
    }
    const [result] = await db.update(salidas).set({ estado, updatedAt: new Date() })
      .where(and(eq(salidas.id, s.id), eq(salidas.estado, s.estado)));
    if (!result.affectedRows) return fail(409, { error: 'La salida cambió. Actualizá la página.' });
    redirect(303, '/institucional/salidas/' + s.id);
  },

  agregarAlumnos: async ({ request, locals, params }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuario = locals.usuario.usuarioId;
    const salida = await salidaGestion(usuario, params.id);
    const fd = await request.formData();
    const ids = fd.getAll('alumno').map(v => identificador(v) ?? 0);
    if (!ids.length || ids.length > 500 || ids.includes(0)) return fail(400, { error: 'Elegí alumnos del curso.' });
    if (!(await agregarAutorizaciones(usuario, salida, [...new Set(ids)]))) {
      return fail(409, { error: 'La salida debe estar aprobada y vigente.' });
    }
    redirect(303, '/institucional/salidas/' + salida.id);
  },

  preparar: async ({ request, locals, params }) => {
    if (!locals.usuario) redirect(303, '/auth');
    const usuario = locals.usuario.usuarioId;
    const salida = await salidaGestion(usuario, params.id);
    const fd = await request.formData();
    const id = identificador(fd.get('autorizacion'));
    if (!id) return fail(400, { error: 'Elegí una autorización.' });
    const token = await prepararEntrega(usuario, salida, id, fd.get('renovar') === '1');
    if (!token) return fail(409, { error: 'La autorización ya no está disponible. Revisá el estado de la salida.' });
    return { enlace: { id, token } };
  }
};
