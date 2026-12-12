import { b as private_env } from './shared-server-9-2j12mp.js';
import { i as initDb } from './db-CYp_uZir.js';
import { S as SESSION_COOKIE_NAME, l as loadSession } from './session-BRlzyhm6.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-6uEsaCqQ.js';
import 'drizzle-orm';
import 'node:crypto';

//#region src/hooks.server.ts
async function init() {
	await initDb();
}
var handle = async ({ event, resolve }) => {
	const cookie = event.cookies.get(SESSION_COOKIE_NAME);
	if (cookie) {
		try {
			event.locals.usuario = await loadSession(cookie);
		} catch (err) {
			console.error("[legajo] No se pudo cargar la sesión.");
			event.locals.usuario = null;
		}
		if (!event.locals.usuario) event.cookies.delete(SESSION_COOKIE_NAME, { path: "/" });
	} else event.locals.usuario = null;
	const response = await resolve(event);
	response.headers.set("X-Content-Type-Options", "nosniff");
	response.headers.set("X-Frame-Options", "DENY");
	if (/^\/(autorizar|preceptor|institucional|observaciones|gabinete|api|votar|responder-agrupacion|agrupamientos|aula|pizarra)(\/|$)/.test(event.url.pathname)) {
		response.headers.set("Referrer-Policy", "same-origin");
		response.headers.set("Cache-Control", "private, no-store");
		response.headers.set("X-Robots-Tag", "noindex, nofollow");
	} else response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	response.headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
	if (private_env.NODE_ENV === "production") response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
	return response;
};

export { handle, init };
//# sourceMappingURL=hooks.server-CzWp_FqE.js.map
