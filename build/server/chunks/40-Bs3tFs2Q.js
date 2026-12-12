import { e as exigirGabinete } from './acceso-BvdpLrDe.js';
import { D as DIAS_REVISION } from './guia-D318rbxm.js';
import { e as elegirRuta } from './rutas-C3dZcd8-.js';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-CTy3XIoy.js';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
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

const index = 40;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CK6gEraE.js')).default;
const server_id = "src/routes/gabinete/guia/+page.server.ts";
const imports = ["_app/immutable/nodes/40.BucrKr2V.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/BQV1mb8U.js"];
const stylesheets = ["_app/immutable/assets/HojaDeRuta.nVWWAbDu.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=40-Bs3tFs2Q.js.map
