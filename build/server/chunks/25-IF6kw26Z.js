import { c as cursosVisiblesPara } from './authz-BzGP6BN0.js';
import { l as listarCursos } from './cursos-DeIH_P4j.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { redirect } from '@sveltejs/kit';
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

//#region src/routes/cursos/+page.server.ts
var load = async ({ locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	try {
		return {
			cursos: await cursosVisiblesPara(locals.usuario.usuarioId, await listarCursos()),
			error: null
		};
	} catch (err) {
		return {
			cursos: [],
			error: toMoodleErrorMessage(err)
		};
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 25;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BPw4SMZa.js')).default;
const server_id = "src/routes/cursos/+page.server.ts";
const imports = ["_app/immutable/nodes/25.kbbHKGgy.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=25-IF6kw26Z.js.map
