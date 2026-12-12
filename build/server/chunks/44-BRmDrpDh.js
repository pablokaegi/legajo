import { l as listarSalidas } from './salidas-CnSpRgt0.js';
import { e as exigirGestion } from './gestionEscolar-paq5I8tl.js';
import { redirect } from '@sveltejs/kit';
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
import 'node:crypto';
import './authz-D4TK62D7.js';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';

//#region src/routes/institucional/salidas/+page.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = parseInt(url.searchParams.get("page") ?? "1", 10);
	const estado = url.searchParams.get("estado") ?? void 0;
	return {
		lista: await listarSalidas({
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

const index = 44;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DQxIKFWt.js')).default;
const server_id = "src/routes/institucional/salidas/+page.server.ts";
const imports = ["_app/immutable/nodes/44.8NHiuPhM.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=44-BRmDrpDh.js.map
