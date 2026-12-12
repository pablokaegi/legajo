import { r as registrarAccion, i as ipDe } from './audit-CRLw9eHS.js';
import { e as exigirGabinete } from './acceso-B00kZ9RY.js';
import { c as categoriasValidas, p as parseCategorias } from './categorias-BK8Z_nGh.js';
import { b as TIPO_IDS, f as fechaMasDias, D as DIAS_REVISION, a as ESTADO_IDS, G as GUIA_POR_NIVEL, T as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-EGVtkUDu.js';
import { o as obtenerCaso, d as agregarIntervencion, e as actualizarCaso, f as listarEquipoGabinete } from './gabinete-CGdY3S02.js';
import { fail, error } from '@sveltejs/kit';
import './db-CaFT6C-A.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-B3L-aIbl.js';
import 'drizzle-orm';
import './agrupamientos-BAQO1aV0.js';
import 'node:crypto';
import './perfilAlumnos-CzFnEdUr.js';
import './client-BxqafRZe.js';
import './rest-qugARKMk.js';
import './alerta-BpwCzyy7.js';

//#region src/routes/gabinete/casos/[id]/+page.server.ts
var FECHA = /^\d{4}-\d{2}-\d{2}$/;
function idDe(param) {
	const id = Number(param);
	if (!Number.isInteger(id) || id <= 0) error(400, "Caso inválido");
	return id;
}
var load = async ({ locals, params }) => {
	await exigirGabinete(locals.usuario);
	const caso = await obtenerCaso(idDe(params.id));
	if (!caso) error(404, "Caso no encontrado");
	return {
		...caso,
		categorias: parseCategorias(caso.caso.categoriasJson),
		equipo: await listarEquipoGabinete(),
		estados: ESTADOS_CASO,
		tipos: TIPOS_INTERVENCION,
		guia: GUIA_POR_NIVEL,
		hoy: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
	};
};
var actions = {
	actualizar: async ({ request, locals, params }) => {
		const usuarioId = await exigirGabinete(locals.usuario);
		const id = idDe(params.id);
		const actual = await obtenerCaso(id);
		if (!actual) return fail(404, { error: "Caso no encontrado." });
		const fd = await request.formData();
		const estado = String(fd.get("estado") ?? "");
		const nivel = Number(fd.get("nivel"));
		const respRaw = String(fd.get("responsableId") ?? "");
		const revision = String(fd.get("proximaRevision") ?? "").trim();
		const motivo = String(fd.get("motivo") ?? "").trim().slice(0, 5e3);
		const fortalezas = String(fd.get("fortalezas") ?? "").trim().slice(0, 3e3) || null;
		const categorias = categoriasValidas(fd.getAll("categoria"));
		if (!ESTADO_IDS.includes(estado)) return fail(400, { error: "Estado inválido." });
		if (![
			1,
			2,
			3
		].includes(nivel)) return fail(400, { error: "Nivel inválido." });
		if (revision && !FECHA.test(revision)) return fail(400, { error: "Fecha de revisión inválida." });
		if (!motivo) return fail(400, { error: "El motivo no puede quedar vacío." });
		const equipo = await listarEquipoGabinete();
		const responsableId = respRaw ? Number(respRaw) : null;
		if (responsableId != null && !equipo.some((p) => p.id === responsableId)) return fail(400, { error: "El responsable tiene que ser del gabinete." });
		await actualizarCaso(id, {
			estado,
			nivel,
			responsableId,
			proximaRevision: estado === "cerrado" ? null : revision || (nivel !== actual.caso.nivel ? fechaMasDias(DIAS_REVISION[nivel]) : actual.caso.proximaRevision),
			motivo,
			fortalezas,
			categoriasJson: JSON.stringify(categorias)
		});
		await registrarAccion({
			usuarioId,
			accion: "gabinete.caso.actualizar",
			tablaDestino: "gabinete_casos",
			idDestino: id,
			payload: {
				estado,
				nivel
			},
			ip: ipDe(request)
		});
		return { ok: "Caso actualizado." };
	},
	intervencion: async ({ request, locals, params }) => {
		const usuarioId = await exigirGabinete(locals.usuario);
		const id = idDe(params.id);
		const actual = await obtenerCaso(id);
		if (!actual) return fail(404, { error: "Caso no encontrado." });
		const fd = await request.formData();
		const tipo = String(fd.get("tipo") ?? "");
		const fecha = String(fd.get("fecha") ?? "");
		const descripcion = String(fd.get("descripcion") ?? "").trim().slice(0, 5e3);
		const acuerdos = String(fd.get("acuerdos") ?? "").trim().slice(0, 3e3) || null;
		const revision = String(fd.get("proximaRevision") ?? "").trim();
		const visibleFamilia = fd.get("visibleFamilia") === "1";
		if (!TIPO_IDS.includes(tipo)) return fail(400, { error: "Tipo de registro inválido." });
		if (!FECHA.test(fecha)) return fail(400, { error: "Fecha inválida." });
		if (!descripcion) return fail(400, { error: "Describí brevemente qué se hizo." });
		if (revision && !FECHA.test(revision)) return fail(400, { error: "Fecha de revisión inválida." });
		await agregarIntervencion({
			casoId: id,
			tipo,
			fecha,
			descripcion,
			acuerdos,
			visibleFamilia,
			autorId: usuarioId
		});
		const cambios = {};
		if (actual.caso.estado === "derivado") cambios.estado = "evaluacion";
		cambios.proximaRevision = revision || fechaMasDias(DIAS_REVISION[actual.caso.nivel] ?? 28);
		await actualizarCaso(id, cambios);
		await registrarAccion({
			usuarioId,
			accion: "gabinete.intervencion",
			tablaDestino: "gabinete_casos",
			idDestino: id,
			payload: { tipo },
			ip: ipDe(request)
		});
		return { ok: "Registro agregado." };
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 32;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-xIPb1TyV.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/32.B7wmqSOd.js","_app/immutable/chunks/2gc7-r09.js","_app/immutable/chunks/DGtvq-NY.js","_app/immutable/chunks/6hzQE-59.js","_app/immutable/chunks/CcqFcVqd.js","_app/immutable/chunks/DymAb4Hh.js","_app/immutable/chunks/BazlC4SX.js","_app/immutable/chunks/DP1Y9rhH.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=32-BoD9-dyF.js.map
