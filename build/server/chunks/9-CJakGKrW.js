import { d as db, u as usuarios, r as roles, s as sessions } from './db-Bk76sgpo.js';
import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import { count, and, gt, isNull } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import '@sveltejs/kit';

//#region src/routes/admin/+page.server.ts
var load = async ({ locals, setHeaders }) => {
	exigirAdmin(locals.usuario, setHeaders);
	const [usuariosRows, rolesRows, [sesiones]] = await Promise.all([
		db.select({
			id: usuarios.id,
			activo: usuarios.activo
		}).from(usuarios),
		db.selectDistinct({
			rol: roles.rol,
			usuarioId: roles.usuarioId
		}).from(roles),
		db.select({ cantidad: count() }).from(sessions).where(and(gt(sessions.expiresAt, /* @__PURE__ */ new Date()), isNull(sessions.revokedAt)))
	]);
	const porRol = {};
	for (const r of rolesRows) porRol[r.rol] = (porRol[r.rol] ?? 0) + 1;
	return {
		totalUsuarios: usuariosRows.length,
		usuariosActivos: usuariosRows.filter((u) => u.activo).length,
		sesionesActivas: sesiones.cantidad,
		porRol
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 9;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BTxLSmeL.js')).default;
const server_id = "src/routes/admin/+page.server.ts";
const imports = ["_app/immutable/nodes/9.Bt6HNPvg.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BigfC6Gg.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=9-CJakGKrW.js.map
