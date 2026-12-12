import { e as esPreceptorODirectivo } from './authz-DlvN1z8g.js';
import { e as exigirGestion } from './gestionEscolar-Bjj8_igU.js';
import { c as crearEfemeride } from './efemerides-B9RxXPh7.js';
import { redirect, error, fail } from '@sveltejs/kit';
import { z } from 'zod';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';

//#region src/routes/institucional/efemerides/nueva/+page.server.ts
var load = async ({ locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	return {};
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	if (!await esPreceptorODirectivo(locals.usuario.usuarioId)) error(403, "No tenés permiso para crear efemérides.");
	const fd = await request.formData();
	const titulo = fd.get("titulo")?.trim();
	const fecha = fd.get("fecha")?.trim();
	if (!z.string().date().safeParse(fecha).success) return fail(400, { error: "Fecha inválida." });
	if (fd.has("estado") && ![
		"planificado",
		"realizado",
		"cancelado"
	].includes(String(fd.get("estado")))) return fail(400, { error: "Estado inválido." });
	if (!titulo || !fecha) return fail(400, { error: "Título y fecha son requeridos" });
	const cursosArr = (fd.get("cursosResponsables")?.trim() ?? "").split("\n").map((s) => s.trim()).filter(Boolean).map((s) => ({ cursoNombre: s }));
	const cursosJson = cursosArr.length > 0 ? JSON.stringify(cursosArr) : null;
	let id;
	try {
		id = await crearEfemeride(locals.usuario.usuarioId, {
			titulo,
			fecha,
			descripcion: fd.get("descripcion")?.trim() || void 0,
			cursosResponsables: cursosJson ?? void 0,
			docenteResponsable: fd.get("docenteResponsable")?.trim() || void 0,
			estado: fd.get("estado") || "planificado",
			notas: fd.get("notas")?.trim() || void 0
		});
	} catch {
		return fail(500, { error: "Error al guardar la efeméride" });
	}
	throw redirect(303, `/institucional/efemerides/${id}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 48;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D9Ez0X3j.js')).default;
const server_id = "src/routes/institucional/efemerides/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/48.Ci62Qrh9.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=48-DnMxCquv.js.map
