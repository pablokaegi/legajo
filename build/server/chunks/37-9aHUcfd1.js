import { r as registrarAccion } from './audit-C2zA8qlP.js';
import { e as exigirGabinete } from './acceso-CmhzJDmZ.js';
import { n as normalizarPeriodo, a as estadisticasGabinete } from './gabineteEstadisticas-CmCyT9Fw.js';
import './db-D3AMiEi_.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-DBsGhERN.js';
import 'drizzle-orm';
import '@sveltejs/kit';
import './categorias-BK8Z_nGh.js';
import './guia-EGVtkUDu.js';

//#region src/routes/gabinete/informe/+page.server.ts
var load = async ({ locals, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const periodo = normalizarPeriodo(url.searchParams.get("desde"), url.searchParams.get("hasta"));
	await registrarAccion({
		usuarioId,
		accion: "gabinete.informe.institucional",
		payload: periodo
	});
	return {
		e: await estadisticasGabinete(periodo),
		emisor: locals.usuario.nombre
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 37;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Cn6-qC48.js')).default;
const server_id = "src/routes/gabinete/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/37.BxWJTJCG.js","_app/immutable/chunks/C_soZYQ9.js","_app/immutable/chunks/DymAb4Hh.js","_app/immutable/chunks/DRDG-knN.js","_app/immutable/chunks/CKLFwz0X.js","_app/immutable/chunks/COmfa3Ut.js","_app/immutable/chunks/S3oLndDE.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=37-9aHUcfd1.js.map
