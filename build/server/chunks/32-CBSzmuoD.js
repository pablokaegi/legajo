import { e as exigirGabinete, a as ambitoCasos } from './acceso-ZczDAWmk.js';
import { a as ESTADO_IDS, E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { l as listarCasos } from './gabinete-C8rOD6Qk.js';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import 'drizzle-orm';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-pYssDZGU.js';
import './agrupamientos-C6OlHkFo.js';
import 'node:crypto';
import './perfilAlumnos-DhsW277e.js';

//#region src/routes/gabinete/casos/+page.server.ts
var load = async ({ locals, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const estadoRaw = url.searchParams.get("estado") ?? "abiertos";
	const estado = estadoRaw === "todos" ? void 0 : estadoRaw === "abiertos" || ESTADO_IDS.includes(estadoRaw) ? estadoRaw : "abiertos";
	const nivelRaw = Number(url.searchParams.get("nivel"));
	const nivel = [
		1,
		2,
		3
	].includes(nivelRaw) ? nivelRaw : void 0;
	return {
		casos: (await listarCasos({
			estado,
			nivel
		}, await ambitoCasos(usuarioId))).map((f) => ({
			...f.caso,
			responsable: f.responsable
		})),
		estado: estadoRaw,
		nivel: nivel ?? 0,
		estados: ESTADOS_CASO
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 32;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-zJqZC3wD.js')).default;
const server_id = "src/routes/gabinete/casos/+page.server.ts";
const imports = ["_app/immutable/nodes/32.7inLaSaP.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/CQNwOsJS.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=32-CBSzmuoD.js.map
