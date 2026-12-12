import { loadSession, SESSION_COOKIE_NAME } from '$lib/server/session.js';
import { initDb } from '$lib/server/db/index.js';
import type { Handle } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

export async function init() {
  await initDb();
}

export const handle: Handle = async ({ event, resolve }) => {
  const cookie = event.cookies.get(SESSION_COOKIE_NAME);

  if (cookie) {
    try {
      event.locals.usuario = await loadSession(cookie);
    } catch (err) {
      console.error('[legajo] No se pudo cargar la sesión.');
      event.locals.usuario = null;
    }

    if (!event.locals.usuario) {
      event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
    }
  } else {
    event.locals.usuario = null;
  }

  const response = await resolve(event);

  // Headers de seguridad
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  if (/^\/(autorizar|preceptor|institucional|observaciones|gabinete|api|votar|responder-agrupacion|agrupamientos|aula|pizarra)(\/|$)/.test(event.url.pathname)) {
    // Conservar el origen en formularios internos y omitir la referencia al salir del sitio.
    response.headers.set('Referrer-Policy', 'same-origin');
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else {
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  }
  // Micrófono solo para la propia app (semáforo de ruido del modo pizarra; se analiza localmente).
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');

  if (env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  return response;
};
