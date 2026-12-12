import { k as esDirectivoOAdmin, a as alcancePreceptoria } from './authz-CTy3XIoy.js';
import { e as exigirGestion, p as paginaEscolar } from './gestionEscolar-DQCdIyIy.js';
import { l as listarActasConAlumnos } from './actas-CzP2H-qI.js';
import { redirect } from '@sveltejs/kit';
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
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import 'zod';

//#region src/routes/preceptor/actas/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = paginaEscolar(url);
	const estado = url.searchParams.get("estado") ?? void 0;
	const verTodas = await esDirectivoOAdmin(locals.usuario.usuarioId);
	const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
	const { lista, hayMas } = await listarActasConAlumnos({
		page,
		estado,
		usuarioId: locals.usuario.usuarioId,
		verTodas,
		cursosPermitidos
	});
	return {
		lista,
		page,
		hayMas,
		estado: estado ?? null
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 59;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Blbss4vv.js')).default;
const server_id = "src/routes/preceptor/actas/+page.server.ts";
const imports = ["_app/immutable/nodes/59.CWEDWUYz.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=59-Dl-uc_ED.js.map
