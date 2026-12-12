import { o as obtenerHistorialFiltrado } from './observaciones-BHB11H2L.js';
import { redirect } from '@sveltejs/kit';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-DlvN1z8g.js';
import 'drizzle-orm';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import 'zod';

//#region src/routes/observaciones/historial/+page.server.ts
var PAGE_SIZE = 20;
var load = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	const alumno = url.searchParams.get("alumno")?.trim() || void 0;
	const curso = url.searchParams.get("curso")?.trim() || void 0;
	const solicitada = Number(url.searchParams.get("page"));
	const page = Number.isSafeInteger(solicitada * PAGE_SIZE) && Number.isInteger(solicitada) && solicitada > 0 ? solicitada : 1;
	const guardado = Number(url.searchParams.get("guardado")) > 0;
	const { observaciones, total } = await obtenerHistorialFiltrado({
		usuarioId: locals.usuario.usuarioId,
		alumno,
		curso,
		limit: PAGE_SIZE,
		offset: (page - 1) * PAGE_SIZE
	});
	return {
		observaciones,
		total,
		page,
		totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
		filtros: {
			alumno: alumno ?? "",
			curso: curso ?? ""
		},
		guardado
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 57;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-551CW8cj.js')).default;
const server_id = "src/routes/observaciones/historial/+page.server.ts";
const imports = ["_app/immutable/nodes/57.CEZ-yyZC.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/C9583who.js","_app/immutable/chunks/ZIwGwnjj.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=57-KY4BzVh2.js.map
