import { s as esDirectivoOAdmin } from './authz-6uEsaCqQ.js';
import { l as listarCursos } from './cursos-B4HrIwrX.js';
import { i as idEscolar, e as exigirGestion, p as paginaEscolar } from './gestionEscolar-DpKnSez8.js';
import { r as registrarAccion, i as ipDe } from './audit-D2J90KzN.js';
import { R as ResolucionSchema, a as autorizarReincorporacion, l as listarReincorporaciones } from './reincorporaciones-DXPUyaWs.js';
import { redirect, fail } from '@sveltejs/kit';
import './db-CYp_uZir.js';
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
import './faltas-BaQR3Mni.js';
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

const index = 70;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DPW-ScZT.js')).default;
const server_id = "src/routes/preceptor/reincorporaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/70.DtySTEF2.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/CMwJObkf.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/TtiosjUx.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=70-CPsIIT5t.js.map
