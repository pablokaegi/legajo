import { y as puedeVerEvidenciasDeGabinete } from './authz-DBsGhERN.js';
import { a as listarCursos } from './cursos2-aBjM-yEk.js';
import { e as exigirGabinete } from './acceso-CmhzJDmZ.js';
import { E as ESTADOS_CASO } from './guia-EGVtkUDu.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-DOF4KwBO.js';
import { a as resumenTablero, l as listarCasos } from './gabinete-Bs5MehsJ.js';
import './db-D3AMiEi_.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './client-CW75iSlK.js';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-BK8Z_nGh.js';
import './agrupamientos-BoeK8S_f.js';
import 'node:crypto';
import './perfilAlumnos-CL-X7fCq.js';
import './alerta-BpwCzyy7.js';

//#region src/routes/gabinete/+page.server.ts
var load = async ({ locals }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const destino = destinoCuestionarioCiencias();
	const [resumen, derivados, cursos, verObjetivos] = await Promise.all([
		resumenTablero(),
		listarCasos({ estado: "derivado" }),
		listarCursos().catch(() => []),
		destino ? puedeVerEvidenciasDeGabinete(usuarioId, destino.cursoId) : false
	]);
	return {
		resumen,
		verObjetivos,
		derivados: derivados.map((d) => ({
			...d.caso,
			responsable: d.responsable
		})),
		cursos: cursos.map((c) => ({
			id: c.id,
			nombre: c.displayname || c.fullname
		})),
		estados: ESTADOS_CASO
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 28;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CCVXW9Ta.js')).default;
const server_id = "src/routes/gabinete/+page.server.ts";
const imports = ["_app/immutable/nodes/28.CYfdKeAr.js","_app/immutable/chunks/C_soZYQ9.js","_app/immutable/chunks/DymAb4Hh.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=28-6CG9E9_L.js.map
