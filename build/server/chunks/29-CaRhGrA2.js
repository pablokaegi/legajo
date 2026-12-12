import { d as puedeVerEvidenciasDeGabinete } from './authz-D4TK62D7.js';
import { a as listarCursos } from './cursos-DB7h8uV_.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-B4bzULoW.js';
import { E as ESTADOS_CASO } from './guia-EGVtkUDu.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-BQDz4z2c.js';
import { a as resumenTablero, l as listarCasos } from './gabinete-C_AdALoK.js';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-BK8Z_nGh.js';
import './agrupamientos-UrjA5Q5h.js';
import 'node:crypto';
import './perfilAlumnos-UJ845w-l.js';
import './alerta-BpwCzyy7.js';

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

const index = 29;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BHT9r7vg.js')).default;
const server_id = "src/routes/gabinete/+page.server.ts";
const imports = ["_app/immutable/nodes/29.rJuDFOui.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=29-CaRhGrA2.js.map
