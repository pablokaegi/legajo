import { e as esPreceptorODirectivo, a as alcancePreceptoria } from './authz-CTy3XIoy.js';
import { redirect, error } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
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
	const cursos = await alcancePreceptoria(locals.usuario.usuarioId);
	return { puedeReincorporar: cursos === null || cursos.length > 0 };
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 7;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-CCgAZprP.js')).default;
const server_id = "src/routes/preceptor/+layout.server.ts";
const imports = ["_app/immutable/nodes/7.DOpCYWlk.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/DCQpFDda.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=7-D_PKLa-P.js.map
