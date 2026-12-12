import { e as exigirGestion, c as cursosGestion } from './gestionEscolar-DdwFPDMF.js';
import { N as NuevaActaSchema, c as crearActa } from './actas-CR_lNEUF.js';
import { r as registrarAccion, i as ipDe } from './audit-6T1vqLZK.js';
import { redirect, fail, isHttpError } from '@sveltejs/kit';
import './authz-BzGP6BN0.js';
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
import './cursos-DeIH_P4j.js';
import './rest-qugARKMk.js';
import 'zod';

//#region src/routes/preceptor/actas/nueva/+page.server.ts
var load = async ({ locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	return cursosGestion(locals.usuario.usuarioId);
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const form = await request.formData();
	const tareasRaw = form.get("tareas")?.toString() ?? "[]";
	let tareas = [];
	try {
		tareas = JSON.parse(tareasRaw);
	} catch {
		return fail(400, { error: "Datos de acta inválidos." });
	}
	const asistentesRaw = form.get("asistentes")?.toString() ?? "[]";
	let asistentes = [];
	try {
		asistentes = JSON.parse(asistentesRaw);
	} catch {
		return fail(400, { error: "Datos de acta inválidos." });
	}
	const input = {
		cursoMoodleId: form.get("cursoMoodleId") ? Number(form.get("cursoMoodleId")) : void 0,
		fecha: form.get("fecha")?.toString() ?? "",
		titulo: form.get("titulo")?.toString() ?? "",
		resumen: form.get("resumen")?.toString() ?? "",
		acuerdos: form.get("acuerdos")?.toString() || void 0,
		tareas,
		asistentes,
		alumnos: (() => {
			try {
				return JSON.parse(form.get("alumnos")?.toString() ?? "[]");
			} catch {
				return null;
			}
		})()
	};
	const parsed = NuevaActaSchema.safeParse(input);
	if (!parsed.success) return fail(422, {
		error: "Datos inválidos",
		details: parsed.error.flatten()
	});
	if (parsed.data.asistentes.length || parsed.data.tareas.some((t) => t.responsableId)) return fail(400, { error: "Seleccioná únicamente las opciones disponibles en el formulario." });
	let id;
	try {
		id = await crearActa(locals.usuario.usuarioId, parsed.data);
		await registrarAccion({
			usuarioId: locals.usuario.usuarioId,
			accion: "crear_acta",
			tablaDestino: "actas",
			idDestino: id,
			ip: ipDe(request)
		});
	} catch (err) {
		if (isHttpError(err)) return fail(err.status, { error: err.body.message });
		return fail(500, { error: "No se pudo guardar. Revisá el listado antes de reintentar." });
	}
	throw redirect(303, `/preceptor/actas/${id}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 59;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Cy5vpPa8.js')).default;
const server_id = "src/routes/preceptor/actas/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/59.DkJHI8hf.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/CpmZHaUx.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/D5yzJpap.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/CjP1j8cM.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=59-ByzAn7w8.js.map
