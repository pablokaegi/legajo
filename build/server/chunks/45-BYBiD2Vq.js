import { b as obtenerSalida, d as listarAutorizacionesDeSalida } from './salidas-DwPDTVxu.js';
import { redirect, error } from '@sveltejs/kit';
import './db-CaFT6C-A.js';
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

//#region src/routes/institucional/salidas/[id]/archivo/+page.server.ts
var load = async ({ locals, params }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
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

const index = 45;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CeyL7qg1.js')).default;
const server_id = "src/routes/institucional/salidas/[id]/archivo/+page.server.ts";
const imports = ["_app/immutable/nodes/45.CPO6vHB0.js","_app/immutable/chunks/2gc7-r09.js","_app/immutable/chunks/DymAb4Hh.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=45-BYBiD2Vq.js.map
