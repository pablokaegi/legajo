import { e as exigirGestion } from './gestionEscolar-Dw1PUwQK.js';
import { l as listarEfemerides } from './efemerides-CbE-7Cx-.js';
import { redirect } from '@sveltejs/kit';
import './authz-4BoVVYTN.js';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';

//#region src/routes/institucional/efemerides/+page.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = parseInt(url.searchParams.get("page") ?? "1", 10);
	const estado = url.searchParams.get("estado") ?? void 0;
	return {
		lista: await listarEfemerides({
			page,
			estado
		}),
		page,
		estado: estado ?? ""
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 41;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CyhiZdFd.js')).default;
const server_id = "src/routes/institucional/efemerides/+page.server.ts";
const imports = ["_app/immutable/nodes/41.CqNkpmi_.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=41-CZeE2BUl.js.map
