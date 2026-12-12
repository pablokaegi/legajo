import { e as exigirGabinete } from './acceso-B4bzULoW.js';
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

//#region src/routes/gabinete/+layout.server.ts
var load = async ({ locals }) => {
	await exigirGabinete(locals.usuario);
	return {};
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 4;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-flp-dyiL.js')).default;
const server_id = "src/routes/gabinete/+layout.server.ts";
const imports = ["_app/immutable/nodes/4.Baas4DGv.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/DECOeDXd.js","_app/immutable/chunks/Rkv-d8qz.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BigfC6Gg.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=4-8mS394nA.js.map
