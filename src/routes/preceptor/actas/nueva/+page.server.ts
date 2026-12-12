import { exigirGestion, cursosGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect, fail, isHttpError } from '@sveltejs/kit';
import { crearActa, NuevaActaSchema } from '$lib/server/services/actas.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) throw redirect(303, '/auth');
  return cursosGestion(locals.usuario.usuarioId);
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) throw redirect(303, '/auth');
    await exigirGestion(locals.usuario.usuarioId);
    const form = await request.formData();

    const tareasRaw = form.get('tareas')?.toString() ?? '[]';
    let tareas: { descripcion: string; responsableId?: number; dueDate?: string }[] = [];
    try { tareas = JSON.parse(tareasRaw); } catch { return fail(400, { error: 'Datos de acta inválidos.' }); }

    const asistentesRaw = form.get('asistentes')?.toString() ?? '[]';
    let asistentes: { usuarioId: number; rol?: string }[] = [];
    try { asistentes = JSON.parse(asistentesRaw); } catch { return fail(400, { error: 'Datos de acta inválidos.' }); }

    const input = {
      cursoMoodleId: form.get('cursoMoodleId') ? Number(form.get('cursoMoodleId')) : undefined,
      fecha: form.get('fecha')?.toString() ?? '',
      titulo: form.get('titulo')?.toString() ?? '',
      resumen: form.get('resumen')?.toString() ?? '',
      acuerdos: form.get('acuerdos')?.toString() || undefined,
      tareas,
      asistentes,
      alumnos: (() => {
        try { return JSON.parse(form.get('alumnos')?.toString() ?? '[]'); } catch { return null; }
      })()
    };

    const parsed = NuevaActaSchema.safeParse(input);
    if (!parsed.success) {
      return fail(422, { error: 'Datos inválidos', details: parsed.error.flatten() });
    }

    // Este formulario aún no ofrece elección de personal.
    if (parsed.data.asistentes.length || parsed.data.tareas.some(t => t.responsableId)) {
      return fail(400, { error: 'Seleccioná únicamente las opciones disponibles en el formulario.' });
    }
    let id: number;
    try {
      id = await crearActa(locals.usuario.usuarioId, parsed.data);
      await registrarAccion({
        usuarioId: locals.usuario.usuarioId,
        accion: 'crear_acta',
        tablaDestino: 'actas',
        idDestino: id,
        ip: ipDe(request)
      });
    } catch (err) {
      if (isHttpError(err)) return fail(err.status, { error: err.body.message });
      return fail(500, { error: 'No se pudo guardar. Revisá el listado antes de reintentar.' });
    }

    throw redirect(303, `/preceptor/actas/${id}`);
  }
};
