import { z } from 'zod';
import { exigirGestion } from '$lib/server/services/gestionEscolar.js';
import { redirect, error, fail } from '@sveltejs/kit';
import { crearSalida } from '$lib/server/services/salidas.js';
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
      error(403, 'No tenés permiso para crear salidas.');
    const fd = await request.formData();

    const titulo            = (fd.get('titulo') as string)?.trim();
    const fecha             = (fd.get('fecha') as string)?.trim();
    if (!z.string().date().safeParse(fecha).success) return fail(400, { error: 'Fecha inválida.' });
    const destino           = (fd.get('destino') as string)?.trim();
    const responsableNombre = (fd.get('responsableNombre') as string)?.trim();
    const cursoNombre       = (fd.get('cursoNombre') as string)?.trim();

    if (!titulo || !fecha || !destino || !responsableNombre || !cursoNombre) {
      return fail(400, { error: 'Completá todos los campos obligatorios' });
    }

    const cantRaw = parseInt(fd.get('cantidadAlumnos') as string, 10);

    let id: number;
    try {
      ({ id } = await crearSalida(locals.usuario.usuarioId, {
        titulo,
        fecha,
        destino,
        descripcion:        (fd.get('descripcion') as string)?.trim() || undefined,
        responsableNombre,
        cursoNombre,
        cantidadAlumnos:    isNaN(cantRaw) ? undefined : cantRaw,
        costoEstimado:      (fd.get('costoEstimado') as string)?.trim() || undefined,
        notas:              (fd.get('notas') as string)?.trim() || undefined
      }));
    } catch {
      return fail(500, { error: 'Error al guardar la salida' });
    }
    throw redirect(303, `/institucional/salidas/${id}`);
  }
};
