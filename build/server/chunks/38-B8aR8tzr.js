import { r as registrarAccion } from './audit-DmmeLu-W.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-B4bzULoW.js';
import { n as normalizarPeriodo, a as estadisticasGabinete } from './gabineteEstadisticas-D5vL3bLa.js';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-D4TK62D7.js';
import 'drizzle-orm';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-BK8Z_nGh.js';
import './guia-0_77azSP.js';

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

const index = 38;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BwGUJZTM.js')).default;
const server_id = "src/routes/gabinete/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/38.e2rPxrWe.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BrhiLtTs.js","_app/immutable/chunks/DECOeDXd.js","_app/immutable/chunks/Rkv-d8qz.js","_app/immutable/chunks/DhBnGaDM.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=38-B8aR8tzr.js.map
