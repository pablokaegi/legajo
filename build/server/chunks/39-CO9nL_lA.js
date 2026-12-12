import { r as registrarAccion, i as ipDe } from './audit-D2J90KzN.js';
import { e as exigirGabinete, c as cursoGabinete } from './acceso-4Y4LcNeH.js';
import { a as categoriasDesdeAlerta } from './categorias-pYssDZGU.js';
import { g as casoAbiertoDe, f as alertaDelCurso, c as crearCaso, m as motivoDesdeAlerta, h as casosAbiertosPorAlumno, U as UMBRALES } from './gabinete-QXAZnwTX.js';
import { fail, redirect, error } from '@sveltejs/kit';
import './db-CYp_uZir.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-6uEsaCqQ.js';
import 'drizzle-orm';
import './cursos-B4HrIwrX.js';
import './rest-qugARKMk.js';
import './guia-D318rbxm.js';
import './agrupamientos-Bwbr8yw9.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';
import './perfilAlumnos-Ctjsk3rF.js';

//#region src/routes/gabinete/curso/[cursoId]/+page.server.ts
function cursoId(param) {
	const id = Number(param);
	if (!Number.isSafeInteger(id) || id <= 0) error(400, "Curso inválido");
	return id;
}
var load = async ({ locals, params, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const id = cursoId(params.cursoId);
	const conNotas = url.searchParams.get("notas") === "1";
	const { alumnos: roster, nombre: cursoNombre } = await cursoGabinete(usuarioId, id);
	const { filas, hayVotacion } = await alertaDelCurso(id, roster, { conNotas });
	const casos = await casosAbiertosPorAlumno(roster.map((a) => a.id), id);
	return {
		cursoId: id,
		cursoNombre,
		conNotas,
		hayVotacion,
		umbrales: UMBRALES,
		filas: filas.map((f) => ({
			...f,
			casoId: casos.get(f.id) ?? null
		}))
	};
};
var actions = { abrirCaso: async ({ request, locals, params, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const id = cursoId(params.cursoId);
	const fd = await request.formData();
	const alumnoId = Number(fd.get("alumnoId"));
	const { alumnos: roster, nombre: cursoNombre } = await cursoGabinete(usuarioId, id);
	if (!roster.some((a) => a.id === alumnoId)) return fail(400, { error: "Alumno inválido." });
	const existente = await casoAbiertoDe(alumnoId, id);
	if (existente) throw redirect(303, `/gabinete/casos/${existente.id}`);
	const { filas } = await alertaDelCurso(id, roster, { conNotas: url.searchParams.get("notas") === "1" });
	const fila = filas.find((f) => f.id === alumnoId);
	if (!fila || fila.nivel < 2) return fail(409, { error: "La señal cambió o faltan datos. Actualizá el curso y revisá el motivo antes de abrir un caso." });
	const casoId = await crearCaso({
		alumnoMoodleId: alumnoId,
		alumnoNombre: fila.nombre,
		cursoMoodleId: id,
		cursoNombre,
		motivo: motivoDesdeAlerta(fila),
		categorias: categoriasDesdeAlerta(fila),
		nivel: fila.nivel,
		origen: "alerta",
		estado: "evaluacion",
		derivadoPor: usuarioId
	});
	await registrarAccion({
		usuarioId,
		accion: "gabinete.caso.abrir",
		tablaDestino: "gabinete_casos",
		idDestino: casoId,
		ip: ipDe(request)
	});
	throw redirect(303, `/gabinete/casos/${casoId}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 39;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C47f5q3s.js')).default;
const server_id = "src/routes/gabinete/curso/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/39.ibZdPxtL.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/CMwJObkf.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/TtiosjUx.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=39-CO9nL_lA.js.map
