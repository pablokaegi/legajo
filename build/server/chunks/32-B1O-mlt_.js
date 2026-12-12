import { d as puedeVerEvidenciasDeGabinete } from './authz-CTy3XIoy.js';
import { l as listarCursos } from './cursos-Jheg8KQV.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-BvdpLrDe.js';
import { E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-DgaIqS9V.js';
import { a as resumenTablero, l as listarCasos } from './gabinete-BDckIxEU.js';
import './db-BSJL7aQ6.js';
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
import './agrupamientos-DisYRdYD.js';
import 'node:crypto';
import './perfilAlumnos-BHvwrq3N.js';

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

const index = 32;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Bv0OJ9NM.js')).default;
const server_id = "src/routes/gabinete/+page.server.ts";
const imports = ["_app/immutable/nodes/32.Dt5nqxjV.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=32-B1O-mlt_.js.map
