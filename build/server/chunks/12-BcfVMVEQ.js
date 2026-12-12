import { d as db, a as syncLogs } from './db-DA1orqoS.js';
import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import { desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import '@sveltejs/kit';

//#region src/routes/admin/status/+page.server.ts
async function sincronizaciones() {
	const tipos = {
		site_info: "Conexión al campus",
		get_courses: "Cursos",
		get_categories: "Categorías",
		enrolled_users: "Matrícula activa",
		grade_items: "Calificaciones",
		search_users: "Búsqueda de cuentas"
	};
	return (await db.select({
		tipo: syncLogs.tipo,
		status: syncLogs.status,
		createdAt: syncLogs.createdAt
	}).from(syncLogs).orderBy(desc(syncLogs.createdAt)).limit(50)).map((f) => ({
		tipo: tipos[f.tipo] ?? "Consulta de Moodle",
		status: f.status === "ok" ? "ok" : "error",
		createdAt: f.createdAt
	}));
}
var load = async ({ locals, setHeaders }) => {
	exigirAdmin(locals.usuario, setHeaders);
	return { logs: await sincronizaciones() };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 12;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BXf4KyvC.js')).default;
const server_id = "src/routes/admin/status/+page.server.ts";
const imports = ["_app/immutable/nodes/12.CTsXGSAi.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=12-BcfVMVEQ.js.map
