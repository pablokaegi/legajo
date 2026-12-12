import { b as private_env } from './shared-server-9-2j12mp.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { I as registrarVoto, H as idsQueVotaron, O as obtenerSesionPorToken } from './agrupamientos-6n6G5gNY.js';
import { o as enviarVoto, r as datosKiosko, d as votacionAbierta, y as verificarPase, p as padronActivo } from './seguimiento-v40Kli2y.js';
import { fail, error } from '@sveltejs/kit';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import 'drizzle-orm';
import './authz-DlvN1z8g.js';
import './fecha2-C5R1YQ7I.js';
import 'node:crypto';
import 'zod';

//#region src/routes/votar/[token]/+page.server.ts
var invalido = "Necesitás un enlace individual vigente. Pedíselo a tu docente.";
async function acceso(token, url) {
	const pases = url.searchParams.getAll("pase");
	if (pases.length !== 1 || !/^[a-f0-9-]{36}$/i.test(token)) error(404, invalido);
	const sesion = await obtenerSesionPorToken(token);
	if (!sesion || sesion.votoToken !== token || !votacionAbierta(sesion)) error(404, invalido);
	const id = verificarPase(sesion, pases[0], private_env.SESSION_SECRET);
	if (!id) error(404, invalido);
	const [cursos, actuales] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(sesion.cursoMoodleId)]).catch(() => error(503, "No se pudo verificar la matrícula. Intentá nuevamente."));
	const alumnos = padronActivo(sesion, actuales);
	if (!cursos.some((c) => c.id === sesion.cursoMoodleId) || !alumnos.some((a) => a.id === id)) error(404, invalido);
	return {
		sesion,
		alumnos,
		id
	};
}
var load = async ({ params, url, setHeaders }) => {
	setHeaders({
		"cache-control": "private, no-store",
		"x-robots-tag": "noindex, nofollow"
	});
	const { sesion, alumnos, id } = await acceso(params.token, url);
	return datosKiosko(sesion, alumnos, await idsQueVotaron(sesion.id), id);
};
var actions = { default: async ({ request, params, url }) => {
	const { sesion, alumnos, id } = await acceso(params.token, url);
	const resultado = await enviarVoto(sesion, alumnos, await request.formData(), registrarVoto, {
		id,
		token: params.token
	});
	if ("error" in resultado) return fail(resultado.estado, { error: resultado.error });
	return { ok: true };
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 75;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-By9d_EoX.js')).default;
const server_id = "src/routes/votar/[token]/+page.server.ts";
const imports = ["_app/immutable/nodes/75.DDfWIEph.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/vLEZtc83.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DtAWFvHr.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=75-DhO8I3EZ.js.map
