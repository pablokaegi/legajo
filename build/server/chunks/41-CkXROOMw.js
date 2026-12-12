import { e as exigirGabinete } from './acceso-4Y4LcNeH.js';
import { D as DIAS_REVISION } from './guia-D318rbxm.js';
import { e as elegirRuta } from './rutas-C3dZcd8-.js';
import './db-CYp_uZir.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-6uEsaCqQ.js';
import 'drizzle-orm';
import './cursos-B4HrIwrX.js';
import './rest-qugARKMk.js';
import '@sveltejs/kit';

//#region src/routes/gabinete/guia/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	await exigirGabinete(locals.usuario);
	setHeaders({
		"cache-control": "private, no-store",
		"referrer-policy": "no-referrer"
	});
	return {
		dias: DIAS_REVISION,
		inicio: elegirRuta(url.searchParams.get("estrategia")).id
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 41;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Cf8pW0RZ.js')).default;
const server_id = "src/routes/gabinete/guia/+page.server.ts";
const imports = ["_app/immutable/nodes/41.DTAgOA0-.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/DyJqk8dS.js"];
const stylesheets = ["_app/immutable/assets/HojaDeRuta.nVWWAbDu.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=41-CkXROOMw.js.map
