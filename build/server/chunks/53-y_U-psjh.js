import { q as cursosVisiblesPara } from './authz-D4TK62D7.js';
import { a as listarCursos } from './cursos-DB7h8uV_.js';
import { e as exigirStaff } from './acceso2-CNtrZrmb.js';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './rest-qugARKMk.js';
import './agrupamientos-UrjA5Q5h.js';
import 'node:crypto';
import '@sveltejs/kit';

//#region src/routes/pizarra/+page.server.ts
var load = async ({ locals }) => {
	return { cursos: (await cursosVisiblesPara(await exigirStaff(locals.usuario), await listarCursos().catch(() => []))).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	})).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 53;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BH-2buCo.js')).default;
const server_id = "src/routes/pizarra/+page.server.ts";
const imports = ["_app/immutable/nodes/53.C1mh06FU.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=53-y_U-psjh.js.map
