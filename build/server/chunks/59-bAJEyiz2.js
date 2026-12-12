import { g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { l as listarAmonestaciones } from './amonestaciones-BQ-IrzrB.js';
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
import './fecha-DpvwGxIW.js';
import 'zod';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';

//#region src/routes/preceptor/amonestaciones/+page.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = parseInt(url.searchParams.get("page") ?? "1", 10);
	const gravedad = url.searchParams.get("gravedad") ?? void 0;
	const curso = url.searchParams.get("curso") ?? void 0;
	const alumno = url.searchParams.get("alumno") ?? void 0;
	return {
		lista: await listarAmonestaciones({
			page,
			cursosPermitidos: await alcancePreceptoria(locals.usuario.usuarioId),
			gravedad,
			cursoQ: curso ? curso.trim() : void 0,
			alumnoQ: alumno ? alumno.trim() : void 0
		}),
		page,
		gravedad: gravedad ?? null,
		cursoQ: curso ?? "",
		alumnoQ: alumno ?? ""
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 59;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DL2iJoTw.js')).default;
const server_id = "src/routes/preceptor/amonestaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/59.Bnn0MRne.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=59-bAJEyiz2.js.map
