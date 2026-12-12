import { f as esPreceptorODirectivo, g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { redirect, error } from '@sveltejs/kit';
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

//#region src/routes/preceptor/+layout.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) throw redirect(303, `/auth?redirect=${encodeURIComponent(url.pathname)}`);
	if (!await esPreceptorODirectivo(locals.usuario.usuarioId)) error(403, "Esta sección es solo para preceptores y directivos");
	return { puedeReincorporar: await alcancePreceptoria(locals.usuario.usuarioId) === null };
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 7;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-DW6q_4dp.js')).default;
const server_id = "src/routes/preceptor/+layout.server.ts";
const imports = ["_app/immutable/nodes/7.R88Z19du.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/DECOeDXd.js","_app/immutable/chunks/Rkv-d8qz.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BigfC6Gg.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=7-CjyNDIjM.js.map
