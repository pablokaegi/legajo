import { s as puedeCrearObservacion, h as puedeVerCurso, p as puedeEvaluarCurso, c as cursosVisiblesPara, r as rolesDe, t as puedeEvaluarConRoles } from './authz-BzGP6BN0.js';
import { v as verificarAlumnosDelCurso, l as listarCursos, a as listarAlumnosDeCurso } from './cursos-DeIH_P4j.js';
import { l as leerIndicadores, O as ObservacionBaseSchema, t as tieneIndicadores, c as crearObservacionesBulk } from './observaciones-Dh2myNTs.js';
import { fail, redirect } from '@sveltejs/kit';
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
import './fecha2-C5R1YQ7I.js';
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
	const roles = await rolesDe(locals.usuario.usuarioId);
	return {
		cursos,
		evaluables: cursos.filter((c) => puedeEvaluarConRoles(roles, c.id)).map((c) => c.id),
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
		alumnoIds = parsed.map((a) => a?.alumnoMoodleId);
		if (alumnoIds.some((id) => !Number.isSafeInteger(id) || id <= 0) || new Set(alumnoIds).size !== alumnoIds.length) return fail(400, { error: "La selección contiene alumnos inválidos o repetidos." });
	} catch {
		return fail(400, { error: "Datos de alumnos inválidos" });
	}
	const indicadores = leerIndicadores(formData);
	if (!indicadores.success || formData.has("claseId")) return fail(400, { error: "Revisá los indicadores de la observación puntual." });
	const base = {
		cursoMoodleId: Number(formData.get("cursoMoodleId")),
		cursoNombre: String(formData.get("cursoNombre") ?? ""),
		...indicadores.data,
		observacionTexto: String(formData.get("observacionTexto") ?? "").trim() || null,
		fecha: String(formData.get("fecha") ?? "")
	};
	const parsed = ObservacionBaseSchema.safeParse(base);
	if (!parsed.success) {
		const errors = parsed.error.flatten().fieldErrors;
		return fail(400, { error: Object.values(errors).flat()[0] ?? "Datos invalidos" });
	}
	if (!await puedeVerCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId)) return fail(403, { error: "No tenés permiso para registrar observaciones en este curso." });
	const evalua = tieneIndicadores(parsed.data);
	if (evalua && !await puedeEvaluarCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId)) return fail(403, { error: "Solo puede evaluar el docente de la materia o un administrador." });
	if (!evalua && !parsed.data.observacionTexto) return fail(400, { error: "Escribí una nota interna o activá algún indicador." });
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

const index = 54;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-B776xhky.js')).default;
const server_id = "src/routes/observaciones/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/54.CYGVVyRm.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/CpmZHaUx.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/D5yzJpap.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/C-Sw-TKV.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=54-Qyu227ny.js.map
