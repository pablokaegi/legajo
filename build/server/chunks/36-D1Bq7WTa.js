import { r as registrarAccion } from './audit-6T1vqLZK.js';
import { p as paraFamilia } from './familia-CShVUKsA.js';
import { e as exigirGabinete, a as ambitoCasos, c as cursoGabinete, m as matriculasGabinete } from './acceso-D3Qfoalm.js';
import { p as parseCategorias, C as CATEGORIA_POR_ID, e as esUrgente } from './categorias-pYssDZGU.js';
import { b as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-mi29n924.js';
import { o as obtenerCaso, e as listarEquipoGabinete, f as alertaDelCurso } from './gabinete-MVO8fPK3.js';
import { p as priorizarProteccion } from './rutas-C3dZcd8-.js';
import { error } from '@sveltejs/kit';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-BzGP6BN0.js';
import 'drizzle-orm';
import './cursos-DeIH_P4j.js';
import './rest-qugARKMk.js';
import 'node:crypto';
import './perfilAlumnos-CqThiJOZ.js';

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

const index = 36;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D4xQAKEo.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/36.BGnhV_M_.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/D-6V-ky1.js","_app/immutable/chunks/C025TP-5.js","_app/immutable/chunks/yU-2JOj7.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/CY62I-2W.js","_app/immutable/chunks/DJgmzt4U.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=36-D1Bq7WTa.js.map
