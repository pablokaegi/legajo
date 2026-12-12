import { a as obtenerSalida, d as listarAutorizacionesDeSalida } from './salidas-CnSpRgt0.js';
import { e as exigirGestion } from './gestionEscolar-paq5I8tl.js';
import { redirect, error } from '@sveltejs/kit';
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

//#region src/routes/institucional/salidas/[id]/archivo/+page.server.ts
var load = async ({ locals, params }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const id = parseInt(params.id, 10);
	if (isNaN(id)) error(400, "ID inválido");
	const salida = await obtenerSalida(id);
	if (!salida) error(404, "Salida no encontrada");
	const todas = await listarAutorizacionesDeSalida(id);
	return {
		salida,
		recibidas: todas.filter((a) => a.documentoPath),
		pendientes: todas.filter((a) => !a.documentoPath)
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 47;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Nwrd86AK.js')).default;
const server_id = "src/routes/institucional/salidas/[id]/archivo/+page.server.ts";
const imports = ["_app/immutable/nodes/47.DMQsRf9i.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=47-CwBh-Csd.js.map
