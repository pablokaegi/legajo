import { s as puedeCrearObservacion, h as puedeVerCurso, c as cursosVisiblesPara } from './authz-4BoVVYTN.js';
import { v as verificarAlumnosDelCurso, l as listarCursos, a as listarAlumnosDeCurso } from './cursos-Cl1U5tVE.js';
import { O as ObservacionBaseSchema, c as crearObservacionesBulk } from './observaciones-16Acxur3.js';
import { fail, redirect } from '@sveltejs/kit';
import './db-BXRCDKqj.js';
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
import 'zod';

//#region src/routes/observaciones/nueva/+page.server.ts
var load = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	if (!await puedeCrearObservacion(locals.usuario.usuarioId)) throw redirect(303, "/observaciones/historial");
	const cursos = await cursosVisiblesPara(locals.usuario.usuarioId, await listarCursos().catch(() => []));
	const curso = cursos.find((c) => c.id === Number(url.searchParams.get("cursoId")));
	const alumnoId = Number(url.searchParams.get("alumnoId"));
	const alumnoIds = new Set((url.searchParams.get("alumnos") ?? "").split(",").map(Number));
	const estudiantes = curso && (alumnoId > 0 || url.searchParams.has("alumnos")) ? await listarAlumnosDeCurso(curso.id).catch(() => []) : [];
	const alumno = estudiantes.find((a) => a.id === alumnoId);
	const encontrados = estudiantes.filter((a) => alumnoIds.has(a.id));
	return {
		cursos,
		preselect: {
			cursoId: curso?.id ?? null,
			alumnoId: alumno?.id ?? null,
			alumnoNombre: alumno?.fullname ?? null,
			cursoNombre: (curso?.displayname || curso?.fullname) ?? null,
			alumnos: encontrados.length ? encontrados.map((a) => ({
				id: a.id,
				fullname: a.fullname
			})) : null
		}
	};
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) return fail(401, { error: "No autorizado" });
	if (!await puedeCrearObservacion(locals.usuario.usuarioId)) return fail(403, { error: "Sin permiso para registrar observaciones." });
	const formData = await request.formData();
	let alumnoIds;
	try {
		const raw = String(formData.get("alumnos") ?? "[]");
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed) || parsed.length === 0) return fail(400, { error: "Debe seleccionar al menos un alumno" });
		alumnoIds = parsed.map((a) => Number(a.alumnoMoodleId));
	} catch {
		return fail(400, { error: "Datos de alumnos inválidos" });
	}
	const usarEval = formData.get("usarEvaluacion") === "1";
	const base = {
		cursoMoodleId: Number(formData.get("cursoMoodleId")),
		cursoNombre: String(formData.get("cursoNombre") ?? ""),
		actitud: usarEval ? parseInt(String(formData.get("actitud") ?? ""), 10) : null,
		tareaCompleta: usarEval ? formData.get("tareaCompleta") === "true" : null,
		participacion: usarEval ? parseInt(String(formData.get("participacion") ?? ""), 10) : null,
		observacionTexto: String(formData.get("observacionTexto") ?? "").trim() || null,
		fecha: String(formData.get("fecha") ?? "")
	};
	const parsed = ObservacionBaseSchema.safeParse(base);
	if (!parsed.success) {
		const errors = parsed.error.flatten().fieldErrors;
		return fail(400, { error: Object.values(errors).flat()[0] ?? "Datos invalidos" });
	}
	if (!await puedeVerCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId)) return fail(403, { error: "No tenés permiso para registrar observaciones en este curso." });
	let padron;
	try {
		padron = await verificarAlumnosDelCurso(parsed.data.cursoMoodleId, alumnoIds);
	} catch {
		return fail(503, { error: "No se pudo verificar la matrícula en Moodle." });
	}
	if (!padron) return fail(400, { error: "Algún alumno no pertenece al curso." });
	redirect(303, `/observaciones/historial?guardado=${await crearObservacionesBulk(locals.usuario.usuarioId, padron.alumnos, {
		...parsed.data,
		cursoNombre: padron.cursoNombre
	})}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 52;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DnEOMfRy.js')).default;
const server_id = "src/routes/observaciones/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/52.8B9hhTn8.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CsWSBjqb.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=52-Dzd3blcj.js.map
