import { b as private_env } from './shared-server-9-2j12mp.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { H as idsQueVotaron, I as registrarVoto } from './agrupamientos-6n6G5gNY.js';
import { d as votacionAbierta, o as enviarVoto, n as nombresVisibles, q as paseIndividual, r as datosKiosko, p as padronActivo } from './seguimiento-v40Kli2y.js';
import { a as exigirSesion } from './acceso2-GWAQxhP2.js';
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

//#region src/routes/agrupamientos/[id]/votar/+page.server.ts
async function acceso(usuario, parametro) {
	const { sesion } = await exigirSesion(usuario, parametro, "gestionar");
	if (!votacionAbierta(sesion)) return {
		sesion,
		alumnos: []
	};
	const [cursos, actuales] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(sesion.cursoMoodleId)]).catch(() => error(503, "No se pudo verificar la matrícula. Intentá nuevamente."));
	if (!cursos.some((c) => c.id === sesion.cursoMoodleId)) error(404, "Curso no disponible.");
	return {
		sesion,
		alumnos: padronActivo(sesion, actuales)
	};
}
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const { sesion, alumnos } = await acceso(locals.usuario, params.id);
	const abierta = votacionAbierta(sesion);
	const votaron = abierta ? await idsQueVotaron(sesion.id) : /* @__PURE__ */ new Set();
	const distribucion = abierta && !!sesion.votoToken && url.searchParams.get("enlaces") === "1";
	const enlaces = distribucion ? nombresVisibles(alumnos).filter((a) => !votaron.has(a.id)).map((a) => {
		const pase = paseIndividual(sesion, a.id, private_env.SESSION_SECRET);
		return {
			nombre: a.nombre,
			enlace: pase ? "/votar/" + sesion.votoToken + "?pase=" + pase : ""
		};
	}) : [];
	return {
		kiosko: datosKiosko(sesion, alumnos, votaron),
		sesionId: sesion.id,
		conToken: abierta && !!sesion.votoToken,
		distribucion,
		enlaces
	};
};
var actions = { votar: async ({ request, locals, params }) => {
	const { sesion, alumnos } = await acceso(locals.usuario, params.id);
	if (!votacionAbierta(sesion)) return fail(409, { error: "La votación ya no está disponible." });
	const resultado = await enviarVoto(sesion, alumnos, await request.formData(), registrarVoto);
	if ("error" in resultado) return fail(resultado.estado, { error: resultado.error });
	return { ok: true };
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 23;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CvxW-x5b.js')).default;
const server_id = "src/routes/agrupamientos/[id]/votar/+page.server.ts";
const imports = ["_app/immutable/nodes/23.sics8IPV.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/vLEZtc83.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DtAWFvHr.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=23-DPq605cJ.js.map
