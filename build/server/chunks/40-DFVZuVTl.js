import { r as registrarAccion } from './audit-6T1vqLZK.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-D3Qfoalm.js';
import { n as normalizarPeriodo, e as estadisticasGabinete } from './gabineteEstadisticas-Ded-G6Tj.js';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-BzGP6BN0.js';
import 'drizzle-orm';
import './cursos-DeIH_P4j.js';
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

const index = 40;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C68AVxd5.js')).default;
const server_id = "src/routes/gabinete/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/40.DhacEnOj.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/C025TP-5.js","_app/immutable/chunks/yU-2JOj7.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/8f6vHXoj.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=40-DFVZuVTl.js.map
