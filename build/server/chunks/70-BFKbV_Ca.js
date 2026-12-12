import { e as exigirGestion, b as preseleccionGestion } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { S as SolicitudesSchema, s as solicitarReincorporaciones } from './reincorporaciones-B9ILf4a5.js';
import { redirect, fail } from '@sveltejs/kit';
import './authz-CTy3XIoy.js';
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
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import './faltas-plyilXvG.js';
import 'zod';

//#region src/routes/preceptor/reincorporaciones/nueva/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	return preseleccionGestion(locals.usuario.usuarioId, url);
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	await exigirGestion(usuarioId);
	const form = await request.formData();
	let alumnos;
	try {
		alumnos = JSON.parse(String(form.get("alumnos") ?? "[]"));
	} catch {
		return fail(400, { error: "Selección inválida." });
	}
	const parsed = SolicitudesSchema.safeParse({
		cursoMoodleId: Number(form.get("cursoMoodleId")),
		alumnos,
		fechaReincorporacion: String(form.get("fechaReincorporacion") ?? ""),
		observaciones: String(form.get("observaciones") ?? "").trim() || void 0,
		documentoUrl: String(form.get("documentoUrl") ?? "").trim() || void 0,
		linkedFaltaId: form.get("linkedFaltaId") ? Number(form.get("linkedFaltaId")) : void 0
	});
	if (!parsed.success) return fail(422, { error: "Revisá el curso, los estudiantes, la fecha y el enlace de respaldo HTTPS." });
	const { id, total } = await solicitarReincorporaciones(usuarioId, parsed.data);
	await registrarAccion({
		usuarioId,
		accion: "solicitar_reincorporacion",
		tablaDestino: "reincorporaciones",
		idDestino: id,
		payload: { total },
		ip: ipDe(request)
	});
	redirect(303, "/preceptor/reincorporaciones");
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 70;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Cup-QeSt.js')).default;
const server_id = "src/routes/preceptor/reincorporaciones/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/70.BLBgzMzA.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/8VBxUaF-.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=70-BFKbV_Ca.js.map
