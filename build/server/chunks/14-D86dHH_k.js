import { g as alcancesAgrupamientos, r as rolesDe } from './authz-DlvN1z8g.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { d as divisiones, g as gestionaBancos, l as listarSesiones } from './agrupamientos-6n6G5gNY.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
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
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';
import '@sveltejs/kit';

//#region src/routes/agrupamientos/+page.server.ts
var load = async ({ locals, url }) => {
	const usuarioId = await exigirStaff(locals.usuario);
	const [alcances, roles, divs] = await Promise.all([
		alcancesAgrupamientos(usuarioId),
		rolesDe(usuarioId),
		divisiones()
	]);
	const gestiona = await Promise.all(divs.map((d) => gestionaBancos(usuarioId, d)));
	const ids = divs.filter((_, i) => gestiona[i]).map((d) => d.id);
	return {
		lista: (await listarSesiones({
			usuarioId,
			...alcances,
			divisiones: ids
		})).map(({ id, titulo, cursoNombre, estado, fecha, cantidadVotos, tipo, hasta, criterio, grupoId, finalizado }) => ({
			id,
			titulo,
			cursoNombre,
			estado,
			fecha,
			cantidadVotos,
			tipo,
			hasta,
			criterio,
			grupoId,
			finalizado
		})),
		tipo: url.searchParams.get("tipo") ?? "",
		hoy: hoyDeClase(),
		bancos: ids.length > 0 || roles.some((r) => [
			"admin",
			"preceptor",
			"docente",
			"directivo"
		].includes(r.rol)),
		trabajo: roles.some((r) => ["admin", "docente"].includes(r.rol))
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 14;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DHOGc6E0.js')).default;
const server_id = "src/routes/agrupamientos/+page.server.ts";
const imports = ["_app/immutable/nodes/14.X5f9U-xr.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DpIitvJQ.js"];
const stylesheets = ["_app/immutable/assets/PestanasGrupos.Xw-g3Hq7.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=14-D86dHH_k.js.map
