import { r as registrarAccion } from './audit-Btly041T.js';
import { e as exigirGabinete, a as ambitoCasos, c as cursoGabinete, m as matriculasGabinete } from './acceso-ZczDAWmk.js';
import { p as parseCategorias, C as CATEGORIA_POR_ID, e as esUrgente } from './categorias-pYssDZGU.js';
import { b as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-C6OlHkFo.js';
import { o as obtenerCaso, e as listarEquipoGabinete, f as alertaDelCurso } from './gabinete-C8rOD6Qk.js';
import { p as priorizarProteccion } from './rutas-C3dZcd8-.js';
import { p as paraFamilia } from './familia-NXA6cIxs.js';
import { error } from '@sveltejs/kit';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import 'drizzle-orm';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import 'node:crypto';
import './perfilAlumnos-DhsW277e.js';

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

const index = 34;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BTY3cf85.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/34.CRSCxuOX.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BXx41SBC.js","_app/immutable/chunks/BvOt1E8O.js","_app/immutable/chunks/Dva0TqeN.js","_app/immutable/chunks/8J9KcsTM.js","_app/immutable/chunks/CQNwOsJS.js","_app/immutable/chunks/Vfv6V3JH.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=34-HKKyWQF4.js.map
