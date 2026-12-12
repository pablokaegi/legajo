import { d as puedeVerEvidenciasDeGabinete } from './authz-DlvN1z8g.js';
import { a as listarSesionesDelCurso, b as listarVotos, c as analizarRelacionesSociales, e as construirGrafo, m as modoDe, f as evaluacionesPorModo } from './agrupamientos-6n6G5gNY.js';
import { n as nombresVisibles, p as padronActivo, v as votosActivos } from './seguimiento-v40Kli2y.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { m as matriculaComprobada } from './perfilAlumnos-BJVmIaii.js';
import { error } from '@sveltejs/kit';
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
import './fecha2-C5R1YQ7I.js';
import 'node:crypto';
import 'zod';

//#region src/routes/agrupamientos/curso/[cursoId]/+page.server.ts
var load = async ({ locals, params }) => {
	const usuarioId = await exigirStaff(locals.usuario);
	const cursoId = Number(params.cursoId);
	if (!Number.isInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido");
	if (!await puedeVerEvidenciasDeGabinete(usuarioId, cursoId)) error(403, "Análisis reservado a gabinete.");
	const sesiones = (await listarSesionesDelCurso(cursoId)).filter((s) => s.criterio === "afinidad" && s.tipo !== "trabajo" && s.estado === "cerrada" && (!s.finalizado || !!s.grupoId));
	if (sesiones.length === 0) error(404, "No hay sesiones de este curso que puedas ver.");
	const actuales = await matriculaComprobada(cursoId);
	const columnas = [];
	const nombres = /* @__PURE__ */ new Map();
	const celdas = /* @__PURE__ */ new Map();
	for (const [k, s] of sesiones.entries()) {
		const roster = nombresVisibles(padronActivo(s, actuales));
		for (const a of roster) nombres.set(a.id, a.nombre);
		const votos = votosActivos(await listarVotos(s.id), roster);
		const an = analizarRelacionesSociales(construirGrafo(votos, roster, modoDe(s)));
		const acomp = new Set(an?.paraAcompanar.map((p) => p.id) ?? []);
		columnas.push({
			id: s.id,
			titulo: s.titulo,
			fecha: String(s.fecha),
			modo: modoDe(s),
			votos: votos.length,
			participacion: an?.participacion ?? 0,
			reciprocidad: an?.porcentajeReciprocidad ?? 0,
			sinElecciones: an?.metricas.filter((m) => m.exposicion >= 3 && m.recibidas === 0).length ?? 0,
			acompanar: acomp.size,
			clima: an?.climaGrupal ?? "sin_datos"
		});
		for (const m of an?.metricas ?? []) {
			if (!nombres.has(m.id)) continue;
			const fila = celdas.get(m.id) ?? Array.from({ length: sesiones.length }, () => null);
			fila[k] = m.exposicion > 0 ? {
				recibidas: m.recibidas,
				exposicion: m.exposicion,
				mutuas: m.mutuas,
				acompanar: acomp.has(m.id)
			} : null;
			celdas.set(m.id, fila);
		}
	}
	const alumnos = [...nombres.entries()].map(([id, nombre]) => {
		const fila = celdas.get(id) ?? Array.from({ length: sesiones.length }, () => null);
		const conDatos = fila.filter((c) => c != null);
		const sostenida = conDatos.slice(-3).filter((c) => c.acompanar).length >= 2;
		const tasa = (c) => c.recibidas / Math.max(1, c.exposicion);
		let tendencia = null;
		if (sostenida) tendencia = "sostenida";
		else if (conDatos.length >= 2) {
			const primera = conDatos[0];
			const ultima = conDatos[conDatos.length - 1];
			if (primera.acompanar && !ultima.acompanar && tasa(ultima) > tasa(primera)) tendencia = "mejora";
			else if (!primera.acompanar && ultima.acompanar) tendencia = "empeora";
		}
		return {
			id,
			nombre,
			fila,
			tendencia
		};
	}).sort((a, b) => {
		const peso = {
			sostenida: 0,
			empeora: 1,
			mejora: 2
		};
		return (peso[a.tendencia ?? ""] ?? 3) - (peso[b.tendencia ?? ""] ?? 3) || a.nombre.localeCompare(b.nombre, "es");
	});
	return {
		cursoId,
		cursoNombre: sesiones[0].cursoNombre,
		columnas,
		alumnos,
		evaluaciones: await evaluacionesPorModo(sesiones.map((s) => s.id))
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 15;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BScLwrjn.js')).default;
const server_id = "src/routes/agrupamientos/curso/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/15.DRpwsAlc.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=15-AcpnE8K-.js.map
