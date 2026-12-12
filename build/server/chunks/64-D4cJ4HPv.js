import { e as exigirGestion } from './gestionEscolar-Bjj8_igU.js';
import { o as obtenerActaCompleta, u as usuarioPuedeVerActa } from './actas-Cmw8NZPa.js';
import { redirect, error } from '@sveltejs/kit';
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
import 'zod';

//#region src/routes/preceptor/actas/[id]/+page.server.ts
var load = async ({ locals, params, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const id = Number(params.id);
	if (!Number.isSafeInteger(id) || id < 1) error(400, "ID inválido");
	const acta = await obtenerActaCompleta(id);
	if (!acta) error(404, "Acta no encontrada");
	if (!await usuarioPuedeVerActa(locals.usuario.usuarioId, acta)) error(404, "Acta no encontrada");
	return { acta };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 64;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-xz1gqrpW.js')).default;
const server_id = "src/routes/preceptor/actas/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/64.BbjBT4mQ.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=64-D4cJ4HPv.js.map
