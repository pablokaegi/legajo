import { e as exigirGabinete } from './acceso-B4bzULoW.js';
import { D as DIAS_REVISION, T as TIPOS_INTERVENCION, E as ESTADOS_CASO, G as GUIA_POR_NIVEL } from './guia-EGVtkUDu.js';
import { U as UMBRALES } from './alerta-BpwCzyy7.js';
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
var load = async ({ locals }) => {
	await exigirGabinete(locals.usuario);
	return {
		guia: GUIA_POR_NIVEL,
		estados: ESTADOS_CASO,
		tipos: TIPOS_INTERVENCION,
		dias: DIAS_REVISION,
		umbrales: UMBRALES
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 37;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D3D5IXby.js')).default;
const server_id = "src/routes/gabinete/guia/+page.server.ts";
const imports = ["_app/immutable/nodes/37.BUIIOj6T.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=37-BHf0PJHY.js.map
