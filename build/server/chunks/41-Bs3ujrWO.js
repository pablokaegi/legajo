import { r as registrarAccion } from './audit-Ddj8t2Z5.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-BvdpLrDe.js';
import { n as normalizarPeriodo, e as estadisticasGabinete } from './gabineteEstadisticas-R_pHIp3g.js';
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
import '@sveltejs/kit';
import './categorias-pYssDZGU.js';
import './guia-D318rbxm.js';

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
		e: await estadisticasGabinete(periodo, await ambitoCasos(usuarioId)),
		emisor: locals.usuario.nombre
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 41;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-B2LgLLRQ.js')).default;
const server_id = "src/routes/gabinete/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/41.CEoxShJh.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/3nKs_Zin.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/ya9VPDx-.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=41-Bs3ujrWO.js.map
