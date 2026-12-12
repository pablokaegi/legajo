import { e as exigirGabinete, a as ambitoCasos } from './acceso-B4bzULoW.js';
import { a as ESTADO_IDS, E as ESTADOS_CASO } from './guia-EGVtkUDu.js';
import { l as listarCasos } from './gabinete-C_AdALoK.js';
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
import './agrupamientos-UrjA5Q5h.js';
import 'node:crypto';
import './perfilAlumnos-UJ845w-l.js';
import './alerta-BpwCzyy7.js';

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
const component = async () => component_cache ??= (await import('./_page.svelte-C3E0KU_f.js')).default;
const server_id = "src/routes/gabinete/casos/+page.server.ts";
const imports = ["_app/immutable/nodes/32.BXXdr2GI.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/C9BT4TmL.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=32-B5LTIXz9.js.map
