import { d as db, u as usuarios, s as sessions } from './db-BXRCDKqj.js';
import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import { eq, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import '@sveltejs/kit';

//#region src/routes/admin/conectados/+page.server.ts
function dispositivo(ua) {
	if (!ua) return "Desconocido";
	if (/Android/i.test(ua)) return "Android";
	if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
	if (/Windows/i.test(ua)) return "Windows";
	if (/Macintosh|Mac OS/i.test(ua)) return "Mac";
	if (/Linux/i.test(ua)) return "Linux";
	return "Otro";
}
var load = async ({ locals, setHeaders }) => {
	exigirAdmin(locals.usuario, setHeaders);
	const rows = await db.select({
		createdAt: sessions.createdAt,
		expiresAt: sessions.expiresAt,
		revokedAt: sessions.revokedAt,
		userAgent: sessions.userAgent,
		nombre: usuarios.nombre,
		email: usuarios.email
	}).from(sessions).innerJoin(usuarios, eq(usuarios.id, sessions.usuarioId)).orderBy(desc(sessions.createdAt)).limit(60);
	const ahora = Date.now();
	return { conexiones: rows.map((r) => ({
		createdAt: r.createdAt,
		dispositivo: dispositivo(r.userAgent),
		nombre: r.nombre,
		email: r.email,
		activa: !r.revokedAt && new Date(r.expiresAt).getTime() > ahora
	})) };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 11;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DzsU1utl.js')).default;
const server_id = "src/routes/admin/conectados/+page.server.ts";
const imports = ["_app/immutable/nodes/11.DGoacbsY.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=11-6-95grXb.js.map
