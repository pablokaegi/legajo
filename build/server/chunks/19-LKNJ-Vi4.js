import { d as puedeVerEvidenciasDeGabinete } from './authz-DlvN1z8g.js';
import { b as listarVotos, e as construirGrafo, m as modoDe, c as analizarRelacionesSociales, t as redondear } from './agrupamientos-6n6G5gNY.js';
import { n as nombresVisibles, p as padronActivo, v as votosActivos } from './seguimiento-v40Kli2y.js';
import { a as exigirSesion } from './acceso2-GWAQxhP2.js';
import { m as matriculaComprobada, o as obtenerConducta } from './perfilAlumnos-BJVmIaii.js';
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

//#region src/lib/server/agrupamientos/estadisticas.ts
function calcularEstadisticas(g, votos) {
	if (g.votantes.size === 0) return null;
	const ref = (id) => ({
		id,
		nombre: g.nombre(id)
	});
	let totalElecciones = 0;
	for (const a of g.votantes) totalElecciones += g.eleccionesDe(a).length;
	let distribucion;
	if (g.modo === "nominacion") {
		const hist = /* @__PURE__ */ new Map();
		for (const a of g.alumnos) {
			const k = Math.min(g.recibidas(a.id), 5);
			hist.set(k, (hist.get(k) ?? 0) + 1);
		}
		distribucion = [
			0,
			1,
			2,
			3,
			4,
			5
		].map((k) => ({
			etiqueta: k === 5 ? "5 o más" : k === 1 ? "1 elección" : `${k} elecciones`,
			cantidad: hist.get(k) ?? 0
		}));
	} else {
		const hist = {
			1: 0,
			2: 0,
			3: 0,
			4: 0,
			5: 0
		};
		for (const v of votos) for (const c of v.calificaciones) hist[c.puntaje] = (hist[c.puntaje] ?? 0) + 1;
		distribucion = [
			5,
			4,
			3,
			2,
			1
		].map((p) => ({
			etiqueta: `Puntaje ${p}`,
			cantidad: hist[p]
		}));
	}
	const masElegidos = g.alumnos.map((a) => ({
		id: a.id,
		nombre: a.nombre,
		recibidas: g.recibidas(a.id),
		exposicion: g.exposicion(a.id)
	})).filter((x) => x.recibidas > 0).sort((x, y) => y.recibidas - x.recibidas || x.nombre.localeCompare(y.nombre, "es"));
	const masBloqueados = g.alumnos.map((a) => ({
		id: a.id,
		nombre: a.nombre,
		cantidad: g.rechazosRecibidos(a.id)
	})).filter((x) => x.cantidad > 0).sort((x, y) => y.cantidad - x.cantidad);
	const pidio = /* @__PURE__ */ new Map();
	for (const v of votos) if (v.bloqueadoMoodleId != null) pidio.set(v.votanteMoodleId, v.bloqueadoMoodleId);
	const bloqueosMutuos = g.paresBloqueados.filter(([a, b]) => pidio.get(a) === b && pidio.get(b) === a).map(([a, b]) => ({
		a: ref(a),
		b: ref(b)
	}));
	const totalCurso = g.alumnos.length;
	return {
		modo: g.modo,
		totalVotantes: g.votantes.size,
		totalCurso,
		participacion: totalCurso > 0 ? redondear(g.votantes.size / totalCurso * 100, 1) : 0,
		totalElecciones,
		totalBloqueos: pidio.size,
		distribucion,
		masElegidos,
		masBloqueados,
		bloqueosMutuos,
		mutuas: g.paresMutuos.map(([a, b]) => ({
			a: ref(a),
			b: ref(b)
		}))
	};
}
//#endregion
//#region src/lib/server/agrupamientos/sintonia.ts
function parsePrediccion(raw) {
	if (!raw) return null;
	try {
		const p = JSON.parse(raw);
		const ids = (x) => Array.isArray(x) ? x.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
		return {
			menosElegidos: ids(p?.menosElegidos),
			masElegidos: ids(p?.masElegidos),
			fecha: String(p?.fecha ?? "")
		};
	} catch {
		return null;
	}
}
function comparar(predichos, reales, nombre) {
	const p = new Set(predichos);
	const r = new Set(reales);
	const ref = (id) => ({
		id,
		nombre: nombre(id)
	});
	return {
		aciertos: [...r].filter((id) => p.has(id)).map(ref),
		noDetectados: [...r].filter((id) => !p.has(id)).map(ref),
		sorpresas: [...p].filter((id) => !r.has(id)).map(ref),
		deteccion: r.size > 0 ? Math.round([...r].filter((id) => p.has(id)).length / r.size * 100) : null
	};
}
function compararPrediccion(pred, analisis, nombre) {
	return {
		menos: comparar(pred.menosElegidos, analisis.menosElegidos, nombre),
		mas: comparar(pred.masElegidos, analisis.referentes.map((r) => r.id), nombre)
	};
}
//#endregion
//#region src/routes/agrupamientos/[id]/estadisticas/+page.server.ts
var load = async ({ locals, params }) => {
	const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, "ver");
	if (!await puedeVerEvidenciasDeGabinete(usuarioId, sesion.cursoMoodleId) || sesion.criterio !== "afinidad") error(403, "Análisis reservado a gabinete.");
	const roster = nombresVisibles(padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId)));
	const votos = votosActivos(await listarVotos(sesion.id), roster);
	const grafo = construirGrafo(votos, roster, modoDe(sesion));
	const stats = calcularEstadisticas(grafo, votos);
	const analisis = analizarRelacionesSociales(grafo);
	const prediccion = parsePrediccion(sesion.prediccionJson);
	if (prediccion) {
		const activos = new Set(roster.map((a) => a.id));
		prediccion.masElegidos = prediccion.masElegidos.filter((id) => activos.has(id));
		prediccion.menosElegidos = prediccion.menosElegidos.filter((id) => activos.has(id));
	}
	const sintonia = prediccion && analisis ? compararPrediccion(prediccion, analisis, grafo.nombre) : null;
	const conductaMap = await obtenerConducta(sesion.cursoMoodleId, roster.map((u) => u.id));
	const conducta = roster.map((u) => ({
		id: u.id,
		nombre: u.nombre,
		...conductaMap.get(u.id)
	})).filter((c) => c.observacionesCount > 0 || c.faltas > 0 || c.amonestaciones > 0);
	const { id, titulo, cursoNombre, cursoMoodleId } = sesion;
	return {
		sesion: {
			id,
			titulo,
			cursoNombre,
			cursoMoodleId
		},
		stats,
		analisis,
		conducta,
		sintonia
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 19;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-dDCaw_x-.js')).default;
const server_id = "src/routes/agrupamientos/[id]/estadisticas/+page.server.ts";
const imports = ["_app/immutable/nodes/19.Cov-yoqA.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=19-LKNJ-Vi4.js.map
