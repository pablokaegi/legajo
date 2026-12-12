import { redirect } from '@sveltejs/kit';
import { identidadInstitucional } from '$lib/server/institucional.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
  const isAuthRoute = url.pathname.startsWith('/auth');
  const isApiRoute = url.pathname.startsWith('/api');
  // Páginas públicas por token (sin cuenta): votación de alumnos desde el
  // celular y subida de autorizaciones de salidas por las familias.
  const isPublicRoute = url.pathname.startsWith('/votar/') || url.pathname.startsWith('/autorizar/');

  if (isApiRoute || isPublicRoute) {
    return { usuario: null, institucion: identidadInstitucional() };
  }

  if (!locals.usuario && !isAuthRoute) {
    redirect(303, `/auth?redirect=${encodeURIComponent(url.pathname)}`);
  }

  if (locals.usuario && isAuthRoute) {
    redirect(303, '/');
  }

  const u = locals.usuario;
  const usuario = u ? { usuarioId: u.usuarioId, nombre: u.nombre, email: u.email, roles: u.roles } : null;
  return { usuario, institucion: identidadInstitucional() };
};
