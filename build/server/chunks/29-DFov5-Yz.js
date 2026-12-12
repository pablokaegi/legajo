import { d as db, y as criteriosAula, o as observaciones, e as clasesAula, u as usuarios } from './db-DA1orqoS.js';
import { m as moodle } from './cursos-DeIH_P4j.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { a as accesoAula, n as numeroFormulario, f as criterioSchema, l as leerFormulario, g as leerItems, c as conflicto, d as asistenciaCurso } from './procedimental-CaqmD7Qe.js';
import { fail, redirect, error } from '@sveltejs/kit';
import { and, eq, inArray, gte, lte, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import './authz-BzGP6BN0.js';
import 'zod';

//#region src/lib/server/services/sumativasDatos.ts
var CONCURRENCIA = 4;
function notaSobreDiez(item) {
	const { graderaw: nota, grademin: min, grademax: max } = item;
	if (item.itemtype !== "mod" && item.itemtype !== "manual" || !Number.isSafeInteger(item.id) || item.id <= 0 || item.scaleid || item.outcomeid || item.gradeishidden || item.gradehiddenbydate || item.gradeneedsupdate || item.status === "excluded" || item.status === "dropped" || item.status === "novalue" || /^ALERE-OBJ(?:-|$)/i.test(item.idnumber ?? "") || nota === null || !Number.isFinite(nota) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min || nota < min || nota > max) return null;
	const normalizada = (nota - min) / (max - min) * 10;
	return Number.isFinite(normalizada) ? normalizada : null;
}
async function consultarSumativas(cursoId, alumnosIds, fuente, padronCompleto = false) {
	if (![cursoId, ...alumnosIds].every((id) => Number.isSafeInteger(id) && id > 0)) throw new Error("Identificador de curso o estudiante inválido.");
	const alumnos = [...new Set(alumnosIds)];
	const informes = /* @__PURE__ */ new Map();
	if (padronCompleto && alumnos.length > 1 && fuente.getGradeItemsForCourse) try {
		const lote = await fuente.getGradeItemsForCourse(cursoId, alumnos);
		for (const informe of lote) informes.set(informe.userid, informe);
	} catch {}
	const pendientes = alumnos.filter((id) => !informes.has(id));
	for (let i = 0; i < pendientes.length; i += CONCURRENCIA) await Promise.all(pendientes.slice(i, i + CONCURRENCIA).map(async (id) => {
		try {
			const informe = await fuente.getGradeItems(cursoId, id);
			if (informe.userid === id) informes.set(id, informe);
		} catch {}
	}));
	const catalogo = /* @__PURE__ */ new Map();
	const porAlumno = {};
	const sinLectura = [];
	for (const id of alumnos) {
		const informe = informes.get(id);
		if (!informe) {
			sinLectura.push(id);
			continue;
		}
		const notas = {};
		for (const item of informe.gradeitems) {
			const nota = notaSobreDiez(item);
			const nombre = typeof item.itemname === "string" ? item.itemname.trim() : "";
			if (nota === null || !nombre || notas[item.id] !== void 0) continue;
			catalogo.set(item.id, nombre);
			notas[item.id] = nota;
		}
		porAlumno[id] = notas;
	}
	return {
		items: [...catalogo].map(([id, nombre]) => ({
			id,
			nombre
		})).sort((a, b) => a.nombre.localeCompare(b.nombre, "es") || a.id - b.id),
		porAlumno,
		sinLectura
	};
}
//#endregion
//#region src/lib/server/services/sumativas.ts
/**
* El llamador valida rol, curso y matrícula activa. Solo indicar padronCompleto
* cuando pide todas las filas del curso. En fichas y filtros se consulta cada ID.
* Devuelve candidatos para que el docente elija las evaluaciones sumativas.
*/
async function leerSumativas(cursoId, alumnosIds, opciones = {}) {
	return consultarSumativas(cursoId, alumnosIds, moodle, opciones.padronCompleto === true);
}
//#endregion
//#region src/routes/cursos/[id]/promedio/+page.server.ts
var actual = () => Number(hoyDeClase().slice(0, 4));
var valido = (n) => Number.isInteger(n) && n >= 2e3 && n <= actual();
var clave = (curso, docente, anio) => and(eq(criteriosAula.cursoMoodleId, curso), eq(criteriosAula.usuarioId, docente), eq(criteriosAula.anio, anio));
async function autores(acceso, anio) {
	const { curso, usuarioId, edita, gabinete } = acceso;
	const ids = /* @__PURE__ */ new Set();
	if (edita) ids.add(usuarioId);
	if (gabinete) {
		const [config, planillas] = await Promise.all([db.select({ id: criteriosAula.usuarioId }).from(criteriosAula).where(and(eq(criteriosAula.cursoMoodleId, curso.id), eq(criteriosAula.anio, anio))), db.selectDistinct({ id: clasesAula.usuarioId }).from(clasesAula).where(and(eq(clasesAula.cursoMoodleId, curso.id), gte(clasesAula.fecha, anio + "-01-01"), lte(clasesAula.fecha, anio + "-12-31")))]);
		for (const autor of [...config, ...planillas]) ids.add(autor.id);
	}
	if (!ids.size) return [];
	return db.select({
		id: usuarios.id,
		nombre: usuarios.nombre
	}).from(usuarios).where(inArray(usuarios.id, [...ids])).orderBy(usuarios.nombre);
}
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const acceso = await accesoAula(locals.usuario?.usuarioId, Number(params.id));
	const { curso, usuarioId, alumnos: padron, edita } = acceso;
	const anio = Number(url.searchParams.get("anio") ?? actual());
	if (!valido(anio)) error(400, "Ciclo lectivo inválido.");
	const docentes = await autores(acceso, anio);
	const docente = Number(url.searchParams.get("docente") ?? (edita ? usuarioId : docentes[0]?.id ?? 0));
	if (docentes.length ? !docentes.some((d) => d.id === docente) : docente !== 0) error(403, "Docente no disponible para este curso.");
	const alumno = Number(url.searchParams.get("alumno") ?? 0);
	const ids = padron.map((a) => a.id);
	if (alumno !== 0 && !ids.includes(alumno)) error(404, "El estudiante no figura en la matrícula.");
	const desde = anio + "-01-01", hasta = anio + "-12-31";
	const [sumativas, [config], registros, asistencia] = await Promise.all([
		leerSumativas(curso.id, ids, { padronCompleto: true }),
		db.select().from(criteriosAula).where(clave(curso.id, docente, anio)).limit(1),
		db.select({
			alumnoId: observaciones.alumnoMoodleId,
			fecha: observaciones.fecha,
			claseId: observaciones.claseId,
			bloque: clasesAula.bloque,
			tareaCompleta: observaciones.tareaCompleta,
			participacion: observaciones.participacion,
			actitud: observaciones.actitud,
			celular: observaciones.celular,
			llegadaTarde: observaciones.llegadaTarde,
			trabajoAulico: observaciones.trabajoAulico
		}).from(observaciones).leftJoin(clasesAula, eq(clasesAula.id, observaciones.claseId)).where(and(eq(observaciones.usuarioId, docente), eq(observaciones.cursoMoodleId, curso.id), inArray(observaciones.alumnoMoodleId, ids), gte(observaciones.fecha, desde), lte(observaciones.fecha, hasta))).orderBy(desc(observaciones.fecha), desc(clasesAula.bloque)),
		asistenciaCurso(curso.id, desde, hasta)
	]);
	const editable = edita && docente === usuarioId;
	const criterio = config ? {
		desde: config.desde,
		hasta: config.hasta,
		peso: config.peso,
		puntuales: config.puntuales,
		items: leerItems(config.items)
	} : {
		desde,
		hasta,
		peso: 30,
		puntuales: false,
		items: []
	};
	const alumnos = padron.map((a) => ({
		...a,
		registros: [],
		excluidas: 0
	}));
	const porId = new Map(alumnos.map((a) => [a.id, a]));
	for (const { alumnoId, ...r } of registros) {
		const a = porId.get(alumnoId);
		if (!a || !editable && !criterio.puntuales && r.claseId === null) continue;
		if (asistencia.ausentes.has(r.fecha + "/" + alumnoId)) a.excluidas++;
		else a.registros.push(r);
	}
	return {
		curso,
		alumnos,
		docente,
		docentes,
		editable,
		anio,
		criterio,
		revision: config?.revision ?? 0,
		sumativas,
		alumno,
		guardado: editable && !!config && url.searchParams.get("guardado") === String(config.revision)
	};
};
var desactualizado = () => fail(409, { mensaje: "Los criterios se actualizaron en otra ventana. Recargá antes de guardar." });
var actions = { default: async ({ locals, params, request }) => {
	const { curso, usuarioId, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
	const form = await request.formData();
	if (numeroFormulario(form, "docente") !== usuarioId) return fail(403, { mensaje: "Solo podés editar tu propia ponderación." });
	const anio = numeroFormulario(form, "anio");
	const revision = numeroFormulario(form, "revision");
	const datos = criterioSchema.safeParse(leerFormulario(form, "criterio"));
	if (!valido(anio) || revision < 0 || !datos.success || Number(datos.data.desde.slice(0, 4)) !== anio) return fail(400, { mensaje: "Revisá el intervalo del ciclo lectivo, los porcentajes y las actividades." });
	const { items, ...preferencias } = datos.data;
	const condicion = clave(curso.id, usuarioId, anio);
	const [anterior] = await db.select().from(criteriosAula).where(condicion).limit(1);
	if ((anterior?.revision ?? 0) !== revision) return desactualizado();
	const previos = new Set(leerItems(anterior?.items));
	const nuevos = items.filter((id) => !previos.has(id));
	if (nuevos.length) {
		const catalogo = await leerSumativas(curso.id, alumnos.map((a) => a.id), { padronCompleto: true });
		if (nuevos.some((id) => !catalogo.items.some((i) => i.id === id))) return fail(409, { mensaje: "No se pudieron validar todas las actividades en Moodle. Revisá el listado antes de guardar." });
	}
	const valores = {
		...preferencias,
		items: JSON.stringify(items),
		revision: revision + 1
	};
	try {
		if (anterior) {
			const [resultado] = await db.update(criteriosAula).set(valores).where(and(condicion, eq(criteriosAula.revision, revision)));
			if (resultado.affectedRows !== 1) return desactualizado();
		} else await db.insert(criteriosAula).values({
			...valores,
			usuarioId,
			cursoMoodleId: curso.id,
			anio
		});
	} catch (err) {
		if (conflicto(err)) return desactualizado();
		return fail(503, { mensaje: "No se pudo guardar la ponderación. Volvé a intentar." });
	}
	redirect(303, "/cursos/" + curso.id + "/promedio?anio=" + anio + "&docente=" + usuarioId + "&guardado=" + (revision + 1));
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 29;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C2ZG9uxP.js')).default;
const server_id = "src/routes/cursos/[id]/promedio/+page.server.ts";
const imports = ["_app/immutable/nodes/29.B3CT0cFs.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/CpmZHaUx.js","_app/immutable/chunks/D5yzJpap.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/EXNY84_v.js","_app/immutable/chunks/C-Sw-TKV.js"];
const stylesheets = ["_app/immutable/assets/29.BAZklN6E.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=29-DFov5-Yz.js.map
