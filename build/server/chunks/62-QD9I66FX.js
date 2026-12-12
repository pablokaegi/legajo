import { u as puedeGestionarPreceptoriaCurso } from './authz-4BoVVYTN.js';
import { v as verificarAlumnosDelCurso } from './cursos-Cl1U5tVE.js';
import { e as exigirGestion, b as preseleccionGestion } from './gestionEscolar-Dw1PUwQK.js';
import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { N as NuevaFaltaSchema, a as crearFalta } from './faltas-BhT-KwjJ.js';
import { redirect, fail } from '@sveltejs/kit';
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
import './fecha-DpvwGxIW.js';
import 'zod';

//#region src/routes/preceptor/faltas/nueva/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	return preseleccionGestion(locals.usuario.usuarioId, url);
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const form = await request.formData();
	const alumnosRaw = form.get("alumnos")?.toString() ?? "[]";
	let alumnos = [];
	try {
		alumnos = JSON.parse(alumnosRaw);
	} catch {
		return fail(400, { error: "Datos de alumnos inválidos" });
	}
	const input = {
		fecha: form.get("fecha")?.toString() ?? "",
		tipo: form.get("tipo")?.toString() ?? "",
		descripcion: form.get("descripcion")?.toString() || void 0,
		cursoMoodleId: Number(form.get("cursoMoodleId")),
		cursoNombre: form.get("cursoNombre")?.toString() ?? "",
		visibilidad: form.get("visibilidad")?.toString() || "publica",
		alumnos
	};
	const parsed = NuevaFaltaSchema.safeParse(input);
	if (!parsed.success) return fail(422, {
		error: "Datos inválidos",
		details: parsed.error.flatten()
	});
	if (!await puedeGestionarPreceptoriaCurso(locals.usuario.usuarioId, parsed.data.cursoMoodleId)) return fail(403, { error: "No tenés permisos de preceptoría para este curso." });
	let padron;
	try {
		padron = await verificarAlumnosDelCurso(parsed.data.cursoMoodleId, parsed.data.alumnos.map((a) => a.alumnoMoodleId));
	} catch {
		return fail(503, { error: "No se pudo verificar la matrícula en Moodle." });
	}
	if (!padron) return fail(400, { error: "Algún alumno no pertenece al curso." });
	try {
		const notas = new Map(parsed.data.alumnos.map((a) => [a.alumnoMoodleId, a.nota]));
		const id = await crearFalta(locals.usuario.usuarioId, {
			...parsed.data,
			cursoNombre: padron.cursoNombre,
			alumnos: padron.alumnos.map((a) => ({
				...a,
				nota: notas.get(a.alumnoMoodleId)
			}))
		});
		await registrarAccion({
			usuarioId: locals.usuario.usuarioId,
			accion: "crear_falta",
			tablaDestino: "faltas",
			idDestino: id,
			ip: ipDe(request)
		});
	} catch {
		return fail(500, { error: "No se pudo guardar. Revisá el listado antes de reintentar." });
	}
	throw redirect(303, "/preceptor/faltas");
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 62;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-hmy8MFUK.js')).default;
const server_id = "src/routes/preceptor/faltas/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/62.BAZ8qSom.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CsWSBjqb.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/DkUJ3a1U.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=62-QD9I66FX.js.map
