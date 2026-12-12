import { r as registrarAccion, i as ipDe } from './audit-vQug7N1J.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-D4ehm9xQ.js';
import { c as categoriasValidas, p as parseCategorias } from './categorias-pYssDZGU.js';
import { T as TIPO_IDS, f as fechaMasDias, D as DIAS_REVISION, a as ESTADO_IDS, b as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { o as obtenerCaso, b as agregarIntervencion, d as actualizarCaso, e as listarEquipoGabinete } from './gabinete-B1FODspv.js';
import { fail, error } from '@sveltejs/kit';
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
import './authz-DlvN1z8g.js';
import 'drizzle-orm';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';
import './agrupamientos-6n6G5gNY.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'node:crypto';
import './perfilAlumnos-BJVmIaii.js';

//#region src/routes/gabinete/casos/[id]/+page.server.ts
var fechaValida = (valor) => z.string().date().safeParse(valor).success;
function idDe(param) {
	const id = Number(param);
	if (!Number.isSafeInteger(id) || id <= 0) error(400, "Caso inválido");
	return id;
}
var load = async ({ locals, params, setHeaders }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	setHeaders({
		"cache-control": "private, no-store",
		"referrer-policy": "no-referrer"
	});
	const caso = await obtenerCaso(idDe(params.id), await ambitoCasos(usuarioId));
	if (!caso) error(404, "Caso no encontrado");
	return {
		...caso,
		categorias: parseCategorias(caso.caso.categoriasJson),
		equipo: await listarEquipoGabinete(caso.caso.cursoMoodleId),
		estados: ESTADOS_CASO,
		tipos: TIPOS_INTERVENCION,
		hoy: fechaMasDias(0)
	};
};
var actions = {
	actualizar: async ({ request, locals, params }) => {
		const usuarioId = await exigirGabinete(locals.usuario);
		const id = idDe(params.id);
		const actual = await obtenerCaso(id, await ambitoCasos(usuarioId));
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
		if (revision && !fechaValida(revision)) return fail(400, { error: "Fecha de revisión inválida." });
		if (!motivo) return fail(400, { error: "El motivo no puede quedar vacío." });
		const equipo = await listarEquipoGabinete(actual.caso.cursoMoodleId);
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
		const actual = await obtenerCaso(id, await ambitoCasos(usuarioId));
		if (!actual) return fail(404, { error: "Caso no encontrado." });
		const fd = await request.formData();
		const tipo = String(fd.get("tipo") ?? "");
		const fecha = String(fd.get("fecha") ?? "");
		const descripcion = String(fd.get("descripcion") ?? "").trim().slice(0, 5e3);
		const acuerdos = String(fd.get("acuerdos") ?? "").trim().slice(0, 3e3) || null;
		const revision = String(fd.get("proximaRevision") ?? "").trim();
		const visibleFamilia = fd.get("visibleFamilia") === "1";
		if (!TIPO_IDS.includes(tipo)) return fail(400, { error: "Tipo de registro inválido." });
		if (actual.caso.estado === "cerrado") return fail(409, { error: "Este caso está cerrado." });
		if (!fechaValida(fecha)) return fail(400, { error: "Fecha inválida." });
		if (!descripcion) return fail(400, { error: "Describí brevemente qué se hizo." });
		if (revision && (!fechaValida(revision) || revision < fecha)) return fail(400, { error: "Revisá la fecha. La revisión debe ser el día del registro o después." });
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
		cambios.proximaRevision = revision || (actual.caso.proximaRevision && actual.caso.proximaRevision >= fechaMasDias(0) ? actual.caso.proximaRevision : fechaMasDias(DIAS_REVISION[actual.caso.nivel] ?? 28));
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

const index = 39;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DW4EHNn-.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/39.DzJIcL8R.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/CRdjCoct.js","_app/immutable/chunks/BrafDvXC.js","_app/immutable/chunks/C0PxfyBa.js"];
const stylesheets = ["_app/immutable/assets/HojaDeRuta.nVWWAbDu.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=39-8VqZA2Ke.js.map
