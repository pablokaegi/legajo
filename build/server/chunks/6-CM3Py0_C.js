import { e as exigirStaff } from './acceso2-BxFjJPUf.js';
import './authz-BzGP6BN0.js';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './agrupamientos-mi29n924.js';
import 'node:crypto';
import '@sveltejs/kit';

//#region src/routes/pizarra/+layout.server.ts
var load = async ({ locals }) => {
	await exigirStaff(locals.usuario);
	return { nombreDocente: locals.usuario.nombre };
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 6;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-DX4kN90I.js')).default;
const server_id = "src/routes/pizarra/+layout.server.ts";
const imports = ["_app/immutable/nodes/6.BIvcHk_j.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=6-CM3Py0_C.js.map
