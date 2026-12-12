import { g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { l as listarReincorporaciones } from './reincorporaciones-m29EfrJw.js';
import { e as exigirGestion } from './gestionEscolar-paq5I8tl.js';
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
import 'zod';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';

//#region src/routes/preceptor/reincorporaciones/+page.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	if (await alcancePreceptoria(locals.usuario.usuarioId) !== null) error(403, "Este registro requiere acceso institucional.");
	const page = parseInt(url.searchParams.get("page") ?? "1", 10);
	return {
		lista: await listarReincorporaciones({ page }),
		page
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 64;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DoJ6L1gt.js')).default;
const server_id = "src/routes/preceptor/reincorporaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/64.DO_lagEj.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=64-D9bE_mIS.js.map
