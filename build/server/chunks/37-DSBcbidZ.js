import { e as exigirGabinete } from './acceso-B4bzULoW.js';
import { D as DIAS_REVISION } from './guia-0_77azSP.js';
import { e as elegirRuta } from './rutas-C3dZcd8-.js';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-D4TK62D7.js';
import 'drizzle-orm';
import './cursos-DB7h8uV_.js';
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

const index = 37;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BXhEypQt.js')).default;
const server_id = "src/routes/gabinete/guia/+page.server.ts";
const imports = ["_app/immutable/nodes/37.8322gOBu.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/DXoO6k4t.js"];
const stylesheets = ["_app/immutable/assets/HojaDeRuta.nVWWAbDu.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=37-DSBcbidZ.js.map
