import { r as registrarAccion } from './audit-Ddj8t2Z5.js';
import { p as paraFamilia } from './familia-CShVUKsA.js';
import { e as exigirGabinete, a as ambitoCasos, c as cursoGabinete, m as matriculasGabinete } from './acceso-BvdpLrDe.js';
import { p as parseCategorias, C as CATEGORIA_POR_ID, e as esUrgente } from './categorias-pYssDZGU.js';
import { b as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-DisYRdYD.js';
import { o as obtenerCaso, e as listarEquipoGabinete, f as alertaDelCurso } from './gabinete-BDckIxEU.js';
import { p as priorizarProteccion } from './rutas-C3dZcd8-.js';
import { error } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-CTy3XIoy.js';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import 'node:crypto';
import './perfilAlumnos-BHvwrq3N.js';

//#region src/lib/informes/proteccion.ts
function requiereCircuitoInstitucional(raw) {
	if (raw === null) return false;
	try {
		const ids = JSON.parse(raw);
		if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || !CATEGORIA_POR_ID.has(id))) return true;
		return priorizarProteccion(ids, esUrgente(ids));
	} catch {
		return true;
	}
}
//#endregion
//#region src/routes/gabinete/casos/[id]/informe/+page.server.ts
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const usuarioId = await exigirGabinete(locals.usuario);
	const id = Number(params.id);
	if (!Number.isSafeInteger(id) || id <= 0) error(400, "Caso inválido");
	const para = url.searchParams.get("para") ?? "direccion";
	if (para !== "familia" && para !== "direccion") error(400, "Destinatario inválido.");
	const ambito = await ambitoCasos(usuarioId);
	const caso = await obtenerCaso(id, ambito);
	if (!caso) error(404, "Caso no encontrado");
	const c = caso.caso;
	const curso = c.cursoMoodleId === null ? null : ambito === null ? await cursoGabinete(usuarioId, c.cursoMoodleId) : ambito.find((x) => x.id === c.cursoMoodleId);
	const alumnoNombre = c.cursoMoodleId === null ? (await matriculasGabinete(usuarioId, c.alumnoMoodleId)).nombre : curso?.alumnos.find((a) => a.id === c.alumnoMoodleId)?.nombre;
	if (!alumnoNombre) error(403, "No se pudo confirmar la matrícula del estudiante en este curso.");
	await registrarAccion({
		usuarioId,
		accion: "gabinete.informe.caso",
		tablaDestino: "gabinete_casos",
		idDestino: id,
		payload: { para }
	});
	const identificacion = {
		id: c.id,
		alumnoNombre,
		cursoNombre: curso?.nombre ?? null
	};
	if (para === "familia") {
		const proteccion = requiereCircuitoInstitucional(c.categoriasJson);
		return {
			para: "familia",
			caso: identificacion,
			proteccion,
			intervenciones: paraFamilia(caso.intervenciones.map((r) => r.i), proteccion)
		};
	}
	const responsable = (await listarEquipoGabinete(c.cursoMoodleId)).find((p) => p.id === c.responsableId)?.nombre ?? null;
	let indicadores = null;
	let vinculos = [];
	if (curso) {
		indicadores = (await alertaDelCurso(curso.id, [{
			id: c.alumnoMoodleId,
			nombre: alumnoNombre
		}], { conNotas: true }).catch(() => null))?.filas[0] ?? null;
		vinculos = (await obtenerHistorialAgrupamientosDeAlumno(c.alumnoMoodleId, [curso.id]).catch(() => [])).slice(0, 4);
	}
	return {
		para: "direccion",
		caso: {
			...identificacion,
			estado: c.estado,
			nivel: c.nivel,
			motivo: c.motivo,
			fortalezas: c.fortalezas,
			proximaRevision: c.proximaRevision,
			createdAt: c.createdAt,
			derivadoPor: caso.derivadoPorNombre
		},
		categorias: parseCategorias(c.categoriasJson),
		responsable,
		indicadores,
		vinculos,
		intervenciones: caso.intervenciones.map((r) => ({
			...r.i,
			autor: r.autor
		})),
		estados: ESTADOS_CASO,
		tipos: TIPOS_INTERVENCION,
		emisor: locals.usuario.nombre
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 37;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Ci44bGu7.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/37.Q3NwIa3u.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/TvwV3ad2.js","_app/immutable/chunks/3nKs_Zin.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/COTq2tnp.js","_app/immutable/chunks/Bi5UXAfn.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=37-B_YnV3kZ.js.map
