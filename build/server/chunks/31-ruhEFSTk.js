import { d as puedeVerEvidenciasDeGabinete } from './authz-BzGP6BN0.js';
import { l as listarCursos } from './cursos-DeIH_P4j.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-D3Qfoalm.js';
import { E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-f8YNIUae.js';
import { a as resumenTablero, l as listarCasos } from './gabinete-MVO8fPK3.js';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-pYssDZGU.js';
import './agrupamientos-mi29n924.js';
import 'node:crypto';
import './perfilAlumnos-CqThiJOZ.js';

//#region src/routes/gabinete/+page.server.ts
var load = async ({ locals }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const ambito = await ambitoCasos(usuarioId);
	const destino = destinoCuestionarioCiencias();
	const [resumen, derivados, cursos, verObjetivos] = await Promise.all([
		resumenTablero(ambito),
		listarCasos({ estado: "derivado" }, ambito),
		ambito === null ? listarCursos(true).then((filas) => filas.map((c) => ({
			id: c.id,
			nombre: c.displayname || c.fullname
		}))).catch(() => []) : ambito.map((c) => ({
			id: c.id,
			nombre: c.nombre
		})),
		destino ? puedeVerEvidenciasDeGabinete(usuarioId, destino.cursoId) : false
	]);
	return {
		resumen,
		verObjetivos,
		derivados: derivados.map((d) => ({
			...d.caso,
			responsable: d.responsable
		})),
		cursos,
		estados: ESTADOS_CASO
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 31;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Bv0OJ9NM.js')).default;
const server_id = "src/routes/gabinete/+page.server.ts";
const imports = ["_app/immutable/nodes/31.DxQKyhZ0.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=31-ruhEFSTk.js.map
