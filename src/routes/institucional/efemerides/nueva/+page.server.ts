import { z } from 'zod';
import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect, error, fail } from '@sveltejs/kit';
import { crearEfemeride } from '$lib/server/services/efemerides.js';
import { esPreceptorODirectivo } from '$lib/server/services/authz.js';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.usuario) throw redirect(303, '/auth');
  await exigirGestion(locals.usuario.usuarioId);
  return {};
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    if (!locals.usuario) throw redirect(303, '/auth');
    if (!(await esPreceptorODirectivo(locals.usuario.usuarioId)))
      error(403, 'No tenés permiso para crear efemérides.');
    const fd = await request.formData();

    const titulo = (fd.get('titulo') as string)?.trim();
    const fecha  = (fd.get('fecha') as string)?.trim();
    if (!z.string().date().safeParse(fecha).success) return fail(400, { error: 'Fecha inválida.' });
    if (fd.has('estado') && !['planificado', 'realizado', 'cancelado'].includes(String(fd.get('estado')))) return fail(400, { error: 'Estado inválido.' });
    if (!titulo || !fecha) return fail(400, { error: 'Título y fecha son requeridos' });

    // Cursos responsables: textarea con uno por línea → JSON
    const cursosRaw = (fd.get('cursosResponsables') as string)?.trim() ?? '';
    const cursosArr = cursosRaw
      .split('\n').map(s => s.trim()).filter(Boolean)
      .map(s => ({ cursoNombre: s }));
    const cursosJson = cursosArr.length > 0 ? JSON.stringify(cursosArr) : null;

    let id: number;
    try {
      id = await crearEfemeride(locals.usuario.usuarioId, {
        titulo,
        fecha,
        descripcion:        (fd.get('descripcion') as string)?.trim() || undefined,
        cursosResponsables: cursosJson ?? undefined,
        docenteResponsable: (fd.get('docenteResponsable') as string)?.trim() || undefined,
        estado:             (fd.get('estado') as string) || 'planificado',
        notas:              (fd.get('notas') as string)?.trim() || undefined
      });
    } catch {
      return fail(500, { error: 'Error al guardar la efeméride' });
    }
    throw redirect(303, `/institucional/efemerides/${id}`);
  }
};
