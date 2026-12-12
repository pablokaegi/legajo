import { e as exigirGabinete } from './acceso-CmhzJDmZ.js';
import { a as estadisticasGabinete, n as normalizarPeriodo } from './gabineteEstadisticas-CmCyT9Fw.js';
import './authz-DBsGhERN.js';
import './db-D3AMiEi_.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import '@sveltejs/kit';
import './categorias-BK8Z_nGh.js';
import './guia-EGVtkUDu.js';

//#region src/routes/gabinete/estadisticas/+page.server.ts
var load = async ({ locals, url }) => {
	await exigirGabinete(locals.usuario);
	return { e: await estadisticasGabinete(normalizarPeriodo(url.searchParams.get("desde"), url.searchParams.get("hasta"))) };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 35;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Bazuwy8Z.js')).default;
const server_id = "src/routes/gabinete/estadisticas/+page.server.ts";
const imports = ["_app/immutable/nodes/35.Bz9xS9ef.js","_app/immutable/chunks/C_soZYQ9.js","_app/immutable/chunks/DUJovhV9.js","_app/immutable/chunks/DtF1ez95.js","_app/immutable/chunks/DymAb4Hh.js","_app/immutable/chunks/S3oLndDE.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=35-DOrlRAW8.js.map
