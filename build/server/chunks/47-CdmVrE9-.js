import { e as exigirGestion } from './gestionEscolar-Bjj8_igU.js';
import { l as listarEfemerides } from './efemerides-B9RxXPh7.js';
import { redirect } from '@sveltejs/kit';
import './authz-DlvN1z8g.js';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './cursos-BLTRB02r.js';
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

const index = 47;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-B1FkNULD.js')).default;
const server_id = "src/routes/institucional/efemerides/+page.server.ts";
const imports = ["_app/immutable/nodes/47.DFbiCkDu.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=47-CdmVrE9-.js.map
