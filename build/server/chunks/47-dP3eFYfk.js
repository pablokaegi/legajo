import { i as identificador, l as listarSalidas } from './salidas2-D9mxuXOL.js';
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
import './authz-CTy3XIoy.js';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DQCdIyIy.js';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';

//#region src/routes/institucional/salidas/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	if (!locals.usuario) redirect(303, "/auth");
	setHeaders({ "cache-control": "private, no-store" });
	const page = identificador(url.searchParams.get("page") ?? "1");
	const estado = url.searchParams.get("estado") || void 0;
	if (!page || estado && ![
		"borrador",
		"aprobado",
		"realizado",
		"cancelado"
	].includes(estado)) error(400, "Filtro inválido.");
	const rows = await listarSalidas(locals.usuario.usuarioId, page, estado);
	return {
		lista: rows.slice(0, 30),
		siguiente: rows.length > 30,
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
const component = async () => component_cache ??= (await import('./_page.svelte-FRechR3A.js')).default;
const server_id = "src/routes/institucional/salidas/+page.server.ts";
const imports = ["_app/immutable/nodes/47.CnnRbkW4.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=47-dP3eFYfk.js.map
