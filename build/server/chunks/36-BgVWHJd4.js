import { e as exigirGabinete, a as ambitoCasos } from './acceso-B4bzULoW.js';
import { a as estadisticasGabinete, n as normalizarPeriodo } from './gabineteEstadisticas-BNW4DuVq.js';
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
import './categorias-BK8Z_nGh.js';
import './guia-EGVtkUDu.js';

//#region src/routes/gabinete/estadisticas/+page.server.ts
var load = async ({ locals, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	return { e: await estadisticasGabinete(normalizarPeriodo(url.searchParams.get("desde"), url.searchParams.get("hasta")), await ambitoCasos(usuarioId)) };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 36;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BcbkaGfs.js')).default;
const server_id = "src/routes/gabinete/estadisticas/+page.server.ts";
const imports = ["_app/immutable/nodes/36.CKOXxIm0.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/CZg8pWHr.js","_app/immutable/chunks/dC1WGuHA.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/CVzX8RTY.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=36-BgVWHJd4.js.map
