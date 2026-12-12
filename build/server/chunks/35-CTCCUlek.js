import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { e as exigirGabinete, c as cursoGabinete } from './acceso-ZczDAWmk.js';
import { a as categoriasDesdeAlerta } from './categorias-pYssDZGU.js';
import { g as casoAbiertoDe, f as alertaDelCurso, c as crearCaso, m as motivoDesdeAlerta, h as casosAbiertosPorAlumno, U as UMBRALES } from './gabinete-C8rOD6Qk.js';
import { fail, redirect, error } from '@sveltejs/kit';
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
import './guia-D318rbxm.js';
import './agrupamientos-C6OlHkFo.js';
import 'node:crypto';
import './perfilAlumnos-DhsW277e.js';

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

const index = 35;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte--M8Gn1rV.js')).default;
const server_id = "src/routes/gabinete/curso/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/35.BPibVBSv.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/8J9KcsTM.js","_app/immutable/chunks/DBEUAbYY.js","_app/immutable/chunks/2bwYp3C0.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=35-CTCCUlek.js.map
