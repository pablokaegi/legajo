import { e as exigirGestion, b as preseleccionGestion } from './gestionEscolar-Dw1PUwQK.js';
import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { S as SolicitudesSchema, s as solicitarReincorporaciones } from './reincorporaciones-D5X_UtsM.js';
import { redirect, fail } from '@sveltejs/kit';
import './authz-4BoVVYTN.js';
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
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import './faltas-BhT-KwjJ.js';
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

const index = 67;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-HvEziRkS.js')).default;
const server_id = "src/routes/preceptor/reincorporaciones/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/67.CcTxMTyB.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CsWSBjqb.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/DkUJ3a1U.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=67-B3X8TKUT.js.map
