import { d as db, t as salidas } from './db-BXRCDKqj.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { s as salidaGestion, i as identificador, p as prepararEntrega, b as agregarAutorizaciones, f as cambioPermitido, a as cursosDeSalidas, d as datosSalida, g as registroSalida } from './salidas2-C8amNj7r.js';
import { redirect, fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import './gestionEscolar-Dw1PUwQK.js';
import 'zod';
import 'node:crypto';

//#region src/routes/institucional/salidas/[id]/+page.server.ts
var load = async ({ locals, params, url, setHeaders }) => {
	if (!locals.usuario) redirect(303, "/auth");
	setHeaders({ "cache-control": "private, no-store" });
	const { salida, ...registro } = await registroSalida(locals.usuario.usuarioId, params.id);
	const imprimir = url.searchParams.has("imprimir");
	return {
		salida,
		...registro,
		imprimir,
		hoy: hoyCordoba()
	};
};
var actions = {
	editar: async ({ request, locals, params }) => {
		if (!locals.usuario) redirect(303, "/auth");
		const s = await salidaGestion(locals.usuario.usuarioId, params.id);
		if (!s.cursoMoodleId || s.estado !== "borrador") return fail(409, { error: "Solo se pueden editar borradores con curso." });
		const campos = datosSalida.safeParse(Object.fromEntries(await request.formData()));
		if (!campos.success) return fail(400, { error: "Revisá los datos y la fecha de la salida." });
		const [result] = await db.update(salidas).set({
			...campos.data,
			updatedAt: /* @__PURE__ */ new Date()
		}).where(and(eq(salidas.id, s.id), eq(salidas.estado, "borrador")));
		if (!result.affectedRows) return fail(409, { error: "La salida cambió. Actualizá la página." });
		redirect(303, "/institucional/salidas/" + s.id);
	},
	estado: async ({ request, locals, params }) => {
		if (!locals.usuario) redirect(303, "/auth");
		const usuario = locals.usuario.usuarioId;
		const s = await salidaGestion(usuario, params.id);
		const fd = await request.formData();
		const estado = String(fd.get("estado"));
		if (!s.cursoMoodleId || !cambioPermitido(s.estado, estado) || fd.get("confirmar") !== "1") return fail(400, { error: "Confirmá el cambio de estado." });
		if (estado === "aprobado" && (s.fecha < hoyCordoba() || !(await cursosDeSalidas(usuario)).some((c) => c.id === s.cursoMoodleId))) return fail(409, { error: "Revisá el curso y la fecha antes de aprobar." });
		const [result] = await db.update(salidas).set({
			estado,
			updatedAt: /* @__PURE__ */ new Date()
		}).where(and(eq(salidas.id, s.id), eq(salidas.estado, s.estado)));
		if (!result.affectedRows) return fail(409, { error: "La salida cambió. Actualizá la página." });
		redirect(303, "/institucional/salidas/" + s.id);
	},
	agregarAlumnos: async ({ request, locals, params }) => {
		if (!locals.usuario) redirect(303, "/auth");
		const usuario = locals.usuario.usuarioId;
		const salida = await salidaGestion(usuario, params.id);
		const ids = (await request.formData()).getAll("alumno").map((v) => identificador(v) ?? 0);
		if (!ids.length || ids.length > 500 || ids.includes(0)) return fail(400, { error: "Elegí alumnos del curso." });
		if (!await agregarAutorizaciones(usuario, salida, [...new Set(ids)])) return fail(409, { error: "La salida debe estar aprobada y vigente." });
		redirect(303, "/institucional/salidas/" + salida.id);
	},
	preparar: async ({ request, locals, params }) => {
		if (!locals.usuario) redirect(303, "/auth");
		const usuario = locals.usuario.usuarioId;
		const salida = await salidaGestion(usuario, params.id);
		const fd = await request.formData();
		const id = identificador(fd.get("autorizacion"));
		if (!id) return fail(400, { error: "Elegí una autorización." });
		const token = await prepararEntrega(usuario, salida, id, fd.get("renovar") === "1");
		if (!token) return fail(409, { error: "La autorización ya no está disponible. Revisá el estado de la salida." });
		return { enlace: {
			id,
			token
		} };
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 46;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BrJi79__.js')).default;
const server_id = "src/routes/institucional/salidas/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/46.DDvaRupn.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CsWSBjqb.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/B4udbR11.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BXx41SBC.js","_app/immutable/chunks/BhDQJmQO.js","_app/immutable/chunks/owslbXYo.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css","_app/immutable/assets/46.D_DYosIW.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=46-Cj1L6aCr.js.map
