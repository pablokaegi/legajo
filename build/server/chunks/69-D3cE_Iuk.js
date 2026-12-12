import { k as esDirectivoOAdmin } from './authz-CTy3XIoy.js';
import { l as listarCursos } from './cursos-Jheg8KQV.js';
import { i as idEscolar, e as exigirGestion, p as paginaEscolar } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { R as ResolucionSchema, a as autorizarReincorporacion, l as listarReincorporaciones } from './reincorporaciones-B9ILf4a5.js';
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
import './faltas-plyilXvG.js';
import 'zod';

//#region src/routes/preceptor/reincorporaciones/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	await exigirGestion(usuarioId);
	const page = paginaEscolar(url);
	const alumnoQ = url.searchParams.get("alumno")?.trim().slice(0, 200) || "";
	const [{ lista, hayMas }, cursos, puedeAutorizar] = await Promise.all([
		listarReincorporaciones(usuarioId, {
			page,
			alumnoQ
		}),
		listarCursos().catch(() => []),
		esDirectivoOAdmin(usuarioId)
	]);
	const nombres = new Map(cursos.map((c) => [c.id, c.displayname || c.fullname]));
	return {
		lista: lista.map((r) => ({
			...r,
			cursoNombre: r.cursoMoodleId ? nombres.get(r.cursoMoodleId) ?? "Curso " + r.cursoMoodleId : "Histórico sin curso"
		})),
		page,
		alumnoQ,
		hayMas,
		puedeAutorizar
	};
};
var actions = { autorizar: async ({ request, locals }) => {
	if (!locals.usuario) redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	if (!await esDirectivoOAdmin(usuarioId)) return fail(403, { error: "Solo Dirección puede confirmar." });
	const form = await request.formData();
	const id = idEscolar(String(form.get("id") ?? ""));
	const resolucion = ResolucionSchema.safeParse(form.get("resolucion"));
	if (!id || !resolucion.success) return fail(400, { error: "Indicá la referencia de la decisión de Dirección." });
	if (!await autorizarReincorporacion(usuarioId, id, resolucion.data)) return fail(409, { error: "La solicitud ya no está pendiente. Revisá el listado." });
	await registrarAccion({
		usuarioId,
		accion: "autorizar_reincorporacion",
		tablaDestino: "reincorporaciones",
		idDestino: id,
		ip: ipDe(request)
	});
	return { ok: "Reincorporación confirmada." };
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 69;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BL8m_eKR.js')).default;
const server_id = "src/routes/preceptor/reincorporaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/69.CjwErGhJ.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=69-D3cE_Iuk.js.map
