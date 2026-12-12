import { b as private_env } from './shared-server-9-2j12mp.js';
import { d as puedeVerEvidenciasDeGabinete, n as esGabineteOAdmin } from './authz-CTy3XIoy.js';
import { a as listarAlumnosDeCurso, m as moodle, l as listarCursos } from './cursos-Jheg8KQV.js';
import { e as exigirGabinete } from './acceso-BvdpLrDe.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-DgaIqS9V.js';
import { l as leerRegistrosCiencias } from './registrosCiencias-DjYZO18W.js';
import { error } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './rest-qugARKMk.js';

//#region src/lib/server/services/trayectoriaDatos.ts
var esId = (n) => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
async function porLotes(cursos, leer) {
	const filas = [];
	for (let inicio = 0; inicio < cursos.length; inicio += 4) filas.push(...await Promise.all(cursos.slice(inicio, inicio + 4).map(leer)));
	return filas;
}
function actividades(curso, items) {
	const vistos = /* @__PURE__ */ new Set();
	return items.flatMap((item) => {
		if (!esId(item.id) || vistos.has(item.id) || !["mod", "manual"].includes(item.itemtype) || item.gradeishidden || item.gradehiddenbydate || !Number.isFinite(item.grademin) || !Number.isFinite(item.grademax) || item.grademax <= item.grademin) return [];
		vistos.add(item.id);
		const nota = !item.gradeneedsupdate && Number.isFinite(item.graderaw) ? item.graderaw : null;
		const fecha = item.gradedategraded;
		return [{
			id: item.id,
			cursoId: curso.id,
			curso: curso.nombre,
			nombre: item.itemname?.trim() || "Actividad",
			modulo: item.itemmodule || null,
			instancia: esId(item.iteminstance) ? item.iteminstance : null,
			idnumber: item.idnumber?.trim() || null,
			fecha: nota !== null && esId(fecha) && Number.isFinite((/* @__PURE__ */ new Date(fecha * 1e3)).getTime()) ? fecha : null,
			nota,
			minimo: item.grademin,
			maximo: item.grademax,
			escala: nota !== null && item.scaleid ? item.gradeformatted.trim() || "Escala sin etiqueta" : null
		}];
	});
}
async function consultarTrayectoria(usuarioId, alumnoId, fuentes) {
	if (!esId(usuarioId) || !await fuentes.esGabineteOAdmin(usuarioId)) error(403, "La trayectoria es de acceso reservado al gabinete y administración.");
	if (alumnoId !== null && !esId(alumnoId)) error(400, "Elegí un estudiante válido.");
	const catalogo = await fuentes.listarCursos().catch(() => error(503, "No se pudieron consultar los cursos de Moodle."));
	const cursos = /* @__PURE__ */ new Map();
	for (const c of catalogo) {
		if (!esId(c.id) || c.id === 1 || c.visible === 0 || cursos.has(c.id)) continue;
		cursos.set(c.id, {
			id: c.id,
			nombre: c.displayname || c.fullname
		});
	}
	const padrones = await porLotes([...cursos.values()], async (curso) => {
		if (!await fuentes.puedeVerEvidenciasDeGabinete(usuarioId, curso.id)) return null;
		return {
			curso,
			alumnos: await fuentes.listarAlumnosDeCurso(curso.id).catch(() => null)
		};
	});
	const matriculados = /* @__PURE__ */ new Map();
	let padronesSinLeer = 0;
	for (const padron of padrones) {
		if (!padron) continue;
		if (!padron.alumnos) {
			padronesSinLeer++;
			continue;
		}
		for (const a of padron.alumnos) if (esId(a.id) && !matriculados.has(a.id)) matriculados.set(a.id, {
			id: a.id,
			nombre: a.fullname
		});
	}
	const alumnos = [...matriculados.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es-AR") || a.id - b.id);
	const alumno = (alumnoId === null ? alumnos[0] : matriculados.get(alumnoId)) ?? null;
	if (!alumno && padronesSinLeer) error(503, "No se pudo verificar la matrícula en Moodle. Volvé a intentar.");
	if (!alumno && alumnoId !== null) error(403, "El estudiante no figura en los cursos habilitados para tu gabinete.");
	const inscriptos = padrones.flatMap((p) => alumno && p?.alumnos?.some((a) => a.id === alumno.id) ? [p.curso] : []);
	const informes = alumno ? await porLotes(inscriptos, async (curso) => {
		try {
			const informe = await fuentes.getGradeItems(curso.id, alumno.id);
			if (informe.userid !== alumno.id) throw new Error("Informe ajeno al estudiante.");
			return {
				materia: {
					...curso,
					errorLectura: false
				},
				items: actividades(curso, informe.gradeitems)
			};
		} catch {
			return {
				materia: {
					...curso,
					errorLectura: true
				},
				items: []
			};
		}
	}) : [];
	return {
		alumnos,
		alumno,
		materias: informes.map((i) => i.materia),
		evaluaciones: informes.flatMap((i) => i.items).sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0) || a.cursoId - b.cursoId || a.id - b.id),
		padronesSinLeer
	};
}
//#endregion
//#region src/lib/server/services/trayectoria.ts
function leerTrayectoria(usuarioId, alumnoId = null) {
	return consultarTrayectoria(usuarioId, alumnoId, {
		esGabineteOAdmin,
		puedeVerEvidenciasDeGabinete,
		listarCursos: () => listarCursos(true),
		listarAlumnosDeCurso,
		getGradeItems: (curso, alumno) => moodle.getGradeItems(curso, alumno)
	});
}
//#endregion
//#region src/lib/server/services/objetivosTransversales.ts
var acuerdos = [{
	clave: "MAGNITUDES",
	titulo: "Comparar magnitudes",
	revisar: "Proponé dos cantidades con unidades distintas. Observá si las lleva a la misma unidad antes de decidir cuál es mayor.",
	transferir: "Probá con una situación nueva y pedile que explique qué unidades comparó."
}, {
	clave: "DATOS",
	titulo: "Justificar con datos",
	revisar: "Pedile que elija un dato de la tabla y explique cómo sostiene su conclusión.",
	transferir: "Pedile que justifique su respuesta con otra fuente y explique por qué la eligió."
}];
function sintetizarObjetivos(filas) {
	return acuerdos.flatMap(({ clave, titulo, revisar, transferir }) => {
		const patron = new RegExp("^ALERE-OBJ-" + clave + "-[0-9]{2,}$");
		const serie = filas.flatMap((e) => patron.test(e.idnumber ?? "") && e.escala === null && e.minimo === 0 && e.maximo === 2 && e.fecha !== null && e.nota !== null && [
			0,
			1,
			2
		].includes(e.nota) ? [{
			...e,
			fecha: e.fecha,
			nota: e.nota
		}] : []).sort((a, b) => a.fecha - b.fecha || a.id - b.id);
		if (!serie.length) return [];
		const ultimo = serie[serie.length - 1];
		const previo = serie.at(-2);
		const simultaneas = !!previo && (previo.fecha === ultimo.fecha || previo.fecha === serie.at(-3)?.fecha);
		let seguidas = 0;
		for (let i = serie.length - 1; i >= 0 && serie[i].nota < 2; i--) {
			if (serie[i].fecha === serie[i - 1]?.fecha) break;
			seguidas++;
		}
		const reiterado = !simultaneas && seguidas >= 2;
		const materias = new Set(serie.slice(-seguidas).map((e) => e.cursoId)).size;
		return [{
			clave,
			titulo,
			serie,
			lectura: simultaneas ? "Resultados simultáneos" : !previo ? "Primera evidencia" : reiterado ? seguidas + " actividades seguidas por reforzar" + (materias > 1 ? " en " + materias + " materias" : "") : ultimo.nota === 2 && previo.nota === 2 ? "Logrado en las dos últimas" : ultimo.nota > previo.nota ? "Avance en la última actividad" : "Revisar la última actividad",
			reiterado,
			accion: simultaneas ? "Revisá con el equipo las actividades calificadas al mismo tiempo antes de interpretar su evolución." : ultimo.nota === 2 ? transferir : revisar
		}];
	});
}
//#endregion
//#region src/routes/gabinete/por-materia/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const usuarioId = await exigirGabinete(locals.usuario);
	const id = url.searchParams.get("alumno");
	if (id !== null && !/^[1-9]\d*$/.test(id)) error(400, "Elegí un estudiante válido.");
	const datos = await leerTrayectoria(usuarioId, id === null ? null : Number(id));
	const destino = destinoCuestionarioCiencias();
	const ciencias = destino && datos.alumno && datos.materias.some((m) => m.id === destino.cursoId) ? await leerRegistrosCiencias(destino.cursoId, Number(private_env.MOODLE_AULA_TAREA_ID), [datos.alumno.id]) : null;
	return {
		...datos,
		objetivos: sintetizarObjetivos(datos.evaluaciones),
		tieneCiencias: !!ciencias,
		errorFicha: ciencias?.fichas === null,
		ficha: ciencias?.fichas?.[0] ?? null
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 42;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DR7kYVrZ.js')).default;
const server_id = "src/routes/gabinete/por-materia/+page.server.ts";
const imports = ["_app/immutable/nodes/42.R7qjC3_O.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = ["_app/immutable/assets/42.D7dsCmr7.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=42-Be7SM7dJ.js.map
