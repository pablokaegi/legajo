import { a as alcancePreceptoria } from './authz-4BoVVYTN.js';
import { e as exigirGestion, p as paginaEscolar, r as registrosEnMatricula } from './gestionEscolar-Dw1PUwQK.js';
import { l as listarAmonestaciones } from './amonestaciones-BB-KsABL.js';
import { redirect } from '@sveltejs/kit';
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
import './fecha-DpvwGxIW.js';
import 'zod';

//#region src/routes/preceptor/amonestaciones/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = paginaEscolar(url);
	const gravedad = url.searchParams.get("gravedad") ?? void 0;
	const curso = url.searchParams.get("curso") ?? void 0;
	const alumno = url.searchParams.get("alumno") ?? void 0;
	const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
	const registros = await listarAmonestaciones({
		page,
		cursosPermitidos,
		gravedad,
		cursoQ: curso ? curso.trim() : void 0,
		alumnoQ: alumno ? alumno.trim() : void 0
	});
	return {
		lista: await registrosEnMatricula(registros, cursosPermitidos),
		hayMas: registros.length === 20,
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
const component = async () => component_cache ??= (await import('./_page.svelte-B1iVHRdw.js')).default;
const server_id = "src/routes/preceptor/amonestaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/59.9ZNezbd8.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=59-K1lopG-h.js.map
