import { u as puedeGestionarAmonestaciones, a as alcancePreceptoria } from './authz-CTy3XIoy.js';
import { v as verificarAlumnosDelCurso } from './cursos-Jheg8KQV.js';
import { v as verificarVinculados, b as preseleccionGestion } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { N as NuevaAmonestacionSchema, c as crearAmonestacion } from './amonestaciones-BLhwtIKN.js';
import { redirect, fail } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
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

//#region src/routes/preceptor/amonestaciones/nueva/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	const { cursos, preselect } = await preseleccionGestion(locals.usuario.usuarioId, url);
	const alumno = preselect?.alumnos.length === 1 ? preselect.alumnos[0] : null;
	return {
		cursos,
		preselect: alumno && preselect ? {
			alumnoMoodleId: alumno.id,
			alumnoNombre: alumno.fullname,
			cursoMoodleId: preselect.cursoId,
			cursoNombre: preselect.cursoNombre
		} : null
	};
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	if (!await puedeGestionarAmonestaciones(locals.usuario.usuarioId)) return fail(403, { error: "Sin permiso." });
	const form = await request.formData();
	const input = {
		alumnoMoodleId: Number(form.get("alumnoMoodleId")),
		alumnoNombre: form.get("alumnoNombre")?.toString() ?? "",
		fecha: form.get("fecha")?.toString() ?? "",
		gravedad: form.get("gravedad")?.toString() ?? "",
		motivo: form.get("motivo")?.toString() ?? "",
		accionesSugeridas: form.get("accionesSugeridas")?.toString() || void 0,
		cursoMoodleId: form.get("cursoMoodleId") ? Number(form.get("cursoMoodleId")) : void 0,
		cursoNombre: form.get("cursoNombre")?.toString() || void 0
	};
	const parsed = NuevaAmonestacionSchema.safeParse(input);
	if (!parsed.success) return fail(422, {
		error: "Datos inválidos",
		details: parsed.error.flatten()
	});
	const { cursoMoodleId, alumnoMoodleId } = parsed.data;
	const cursos = await alcancePreceptoria(locals.usuario.usuarioId);
	if (cursos && (!cursoMoodleId || !cursos.includes(cursoMoodleId))) return fail(403, { error: "Elegí un curso asignado a tu rol de preceptoría." });
	if (cursoMoodleId) {
		let padron;
		try {
			padron = await verificarAlumnosDelCurso(cursoMoodleId, [alumnoMoodleId]);
		} catch {
			return fail(503, { error: "No se pudo verificar la matrícula en Moodle." });
		}
		if (!padron) return fail(400, { error: "El alumno no pertenece al curso." });
		parsed.data.cursoNombre = padron.cursoNombre;
		parsed.data.alumnoNombre = padron.alumnos[0].alumnoNombre;
	} else {
		const [verificado] = await verificarVinculados(locals.usuario.usuarioId, [alumnoMoodleId]);
		parsed.data.alumnoNombre = verificado.alumnoNombre;
		parsed.data.cursoNombre = void 0;
	}
	let id;
	try {
		id = await crearAmonestacion(locals.usuario.usuarioId, parsed.data);
		await registrarAccion({
			usuarioId: locals.usuario.usuarioId,
			accion: "crear_amonestacion",
			tablaDestino: "amonestaciones",
			idDestino: id,
			ip: ipDe(request)
		});
	} catch {
		return fail(500, { error: "No se pudo guardar. Revisá el listado antes de reintentar." });
	}
	redirect(303, "/preceptor/libro?curso=" + cursoMoodleId + "&alumno=" + alumnoMoodleId + "&asiento=" + id);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 63;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BiGMrEF0.js')).default;
const server_id = "src/routes/preceptor/amonestaciones/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/63.BK_rc1n3.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/8VBxUaF-.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=63-CUXNs91-.js.map
