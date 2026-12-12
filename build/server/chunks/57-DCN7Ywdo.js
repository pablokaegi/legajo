import { g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { N as NuevaActaSchema, c as crearActa } from './actas-DIdZ7yqh.js';
import { r as registrarAccion, i as ipDe } from './audit-DmmeLu-W.js';
import { e as exigirGestion, v as verificarVinculados } from './gestionEscolar-paq5I8tl.js';
import { redirect, fail } from '@sveltejs/kit';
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
import 'zod';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';

//#region src/routes/preceptor/actas/nueva/+page.server.ts
var load = async ({ locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const { listarCursosPreceptoria } = await import('./cursos2-isnJC1EC.js');
	const alcance = await alcancePreceptoria(locals.usuario.usuarioId);
	return { cursos: (await listarCursosPreceptoria().catch(() => [])).filter((c) => !alcance || alcance.includes(c.id)) };
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const form = await request.formData();
	const tareasRaw = form.get("tareas")?.toString() ?? "[]";
	let tareas = [];
	try {
		tareas = JSON.parse(tareasRaw);
	} catch {}
	const asistentesRaw = form.get("asistentes")?.toString() ?? "[]";
	let asistentes = [];
	try {
		asistentes = JSON.parse(asistentesRaw);
	} catch {}
	const input = {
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
				return [];
			}
		})()
	};
	const parsed = NuevaActaSchema.safeParse(input);
	if (!parsed.success) return fail(422, {
		error: "Datos inválidos",
		details: parsed.error.flatten()
	});
	if (parsed.data.asistentes.length || parsed.data.tareas.some((t) => t.responsableId)) return fail(400, { error: "Seleccioná únicamente las opciones disponibles en el formulario." });
	parsed.data.alumnos = await verificarVinculados(locals.usuario.usuarioId, parsed.data.alumnos.map((a) => a.alumnoMoodleId));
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
	} catch {
		return fail(500, { error: "No se pudo guardar. Revisá el listado antes de reintentar." });
	}
	throw redirect(303, `/preceptor/actas/${id}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 57;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-HlzyqvpJ.js')).default;
const server_id = "src/routes/preceptor/actas/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/57.xl2_J5qw.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/CPfjAkKr.js","_app/immutable/chunks/Rkv-d8qz.js","_app/immutable/chunks/7Dq_-mTM.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/T8LKzVqV.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=57-DCN7Ywdo.js.map
