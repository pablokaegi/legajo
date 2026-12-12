import { error, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

// La sesión y los roles se vuelven a consultar en hooks.server en cada petición.
// Los loaders hijos pueden ejecutarse antes del layout y las actions se ejecutan sin él.
export function exigirAdmin(usuario: App.Locals['usuario'], setHeaders?: RequestEvent['setHeaders']) {
  if (!usuario) redirect(303, '/auth');
  if (!usuario.roles.includes('admin')) error(403, 'Esta sección es solo para administradores del sistema.');
  setHeaders?.({ 'cache-control': 'private, no-store' });
  return usuario.usuarioId;
}
