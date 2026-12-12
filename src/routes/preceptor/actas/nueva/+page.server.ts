import { exigirGestion, verificarVinculados } from '$lib/server/services/gestionEscolar.js';
import { alcancePreceptoria } from '$lib/server/services/authz.js';
import { redirect, fail } from '@sveltejs/kit';
import { crearActa, NuevaActaSchema } from '$lib/server/services/actas.js';
import { registrarAccion, ipDe } from '$lib/server/services/audit.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);
  const { listarCursosPreceptoria } = await import('$lib/server/services/cursos.js');
  const alcance = await alcancePreceptoria(locals.usuario.usuarioId);
  const cursos = (await listarCursosPreceptoria().catch(() => [])).filter(c => !alcance || alcance.includes(c.id));
  return { cursos };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) throw redirect(303, '/auth');
    await exigirGestion(locals.usuario.usuarioId);
    const form = await request.formData();

    const tareasRaw = form.get('tareas')?.toString() ?? '[]';
    let tareas: { descripcion: string; responsableId?: number; dueDate?: string }[] = [];
    try { tareas = JSON.parse(tareasRaw); } catch { /* ignorar */ }

    const asistentesRaw = form.get('asistentes')?.toString() ?? '[]';
    let asistentes: { usuarioId: number; rol?: string }[] = [];
    try { asistentes = JSON.parse(asistentesRaw); } catch { /* ignorar */ }

    const input = {
      fecha: form.get('fecha')?.toString() ?? '',
      titulo: form.get('titulo')?.toString() ?? '',
      resumen: form.get('resumen')?.toString() ?? '',
      acuerdos: form.get('acuerdos')?.toString() || undefined,
      tareas,
      asistentes,
      alumnos: (() => {
        try { return JSON.parse(form.get('alumnos')?.toString() ?? '[]'); } catch { return []; }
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
    parsed.data.alumnos = await verificarVinculados(locals.usuario.usuarioId, parsed.data.alumnos.map(a => a.alumnoMoodleId));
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
    } catch {
      return fail(500, { error: 'No se pudo guardar. Revisá el listado antes de reintentar.' });
    }

    throw redirect(303, `/preceptor/actas/${id}`);
  }
};
