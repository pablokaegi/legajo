import { g as alcancesAgrupamientos } from './authz-CTy3XIoy.js';
import { l as listarSesiones } from './agrupamientos-DisYRdYD.js';
import { e as exigirStaff } from './acceso2-CiZiYZ-g.js';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import 'node:crypto';
import '@sveltejs/kit';

//#region src/routes/agrupamientos/+page.server.ts
var load = async ({ locals, url }) => {
	const usuarioId = await exigirStaff(locals.usuario);
	const estado = url.searchParams.get("estado") ?? void 0;
	return {
		lista: (await listarSesiones({
			estado,
			usuarioId,
			...await alcancesAgrupamientos(usuarioId)
		})).map(({ id, titulo, cursoNombre, estado, fecha, cantidadVotos }) => ({
			id,
			titulo,
			cursoNombre,
			estado,
			fecha,
			cantidadVotos
		})),
		estado: estado ?? ""
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 14;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Bg60wfpk.js')).default;
const server_id = "src/routes/agrupamientos/+page.server.ts";
const imports = ["_app/immutable/nodes/14.DSvK0zad.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=14-BjEZRsis.js.map
