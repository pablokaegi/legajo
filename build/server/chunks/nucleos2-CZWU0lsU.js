import { d as db, y as nucleosAula, z as notasNucleo, A as criteriosAula, e as clasesAula, u as usuarios } from './db-BSJL7aQ6.js';
import { m as moodle } from './cursos-Jheg8KQV.js';
import { z } from 'zod';
import { and, eq, sql, gte, lte, inArray } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

//#region src/lib/aula/nucleos.ts
var parcial = z.number().int().min(1).max(10).nullable();
var fila = z.object({
	id: z.number().int().positive(),
	inicial: parcial,
	r1: parcial,
	r2: parcial,
	coloquio: parcial,
	febrero: parcial,
	ausente: z.boolean(),
	origen: z.number().min(0).max(10).nullable().optional()
}).strict();
var esquemaNucleo = z.object({
	id: z.number().int().nonnegative(),
	revision: z.number().int().nonnegative(),
	docente: z.number().int().positive(),
	anio: z.number().int().min(2e3).max(9999),
	tipo: z.enum([
		"oral",
		"evaluacion",
		"moodle"
	]),
	nucleo: z.string().trim().min(2).max(90).regex(/^[^<>\p{Cc}]+$/u).transform((s) => s.replace(/\s+/gu, " ")),
	etapa: z.union([z.literal(1), z.literal(2)]),
	fecha: z.string().date(),
	itemId: z.number().int().positive().nullable(),
	enviar: z.boolean(),
	confirmaColoquio: z.boolean(),
	filas: z.array(fila).min(1).max(500)
}).strict().refine((d) => d.fecha.startsWith(d.anio + "-") && (d.tipo === "moodle" ? !!d.itemId && !d.enviar : !d.itemId));
var instancias = [
	"inicial",
	"r1",
	"r2",
	"coloquio",
	"febrero"
];
var inicioDiciembre = (anio) => anio === 2026 ? "2026-12-14" : anio + "-12-01";
var vacia = {
	inicial: null,
	r1: null,
	r2: null,
	coloquio: null,
	febrero: null,
	ausente: false
};
function validarNotas(f) {
	if (instancias.some((k) => f[k] !== null && (!Number.isInteger(f[k]) || f[k] < 1 || f[k] > 10))) return "Las notas parciales deben ser números enteros del 1 al 10.";
	if (f.ausente && f.inicial !== null) return "Una inasistencia no se califica.";
	if (f.r1 !== null && (f.inicial === null || f.inicial >= 7)) return "El primer recuperatorio requiere un núcleo pendiente.";
	if (f.r2 !== null && (f.r1 === null || f.r1 >= 7)) return "El segundo recuperatorio requiere un primer recuperatorio pendiente.";
	if ((f.coloquio !== null || f.febrero !== null) && (f.r1 === null || (f.r2 ?? f.r1) >= 7)) return "El coloquio corresponde solo a aprendizajes pendientes al cerrar la recuperación.";
	if (f.febrero !== null && f.coloquio !== null && f.coloquio >= 7) return "El núcleo ya se resolvió en diciembre.";
	return null;
}
function validarCambio(antes, despues, confirma) {
	const error = validarNotas(despues);
	if (error) return error;
	if (instancias.some((k) => antes[k] !== null && despues[k] === null)) return "Se debe conservar el historial de notas.";
	if ((antes.coloquio !== null || antes.febrero !== null) && antes.r2 === null && despues.r2 !== null) return "La recuperación ya se cerró para este núcleo.";
	if (antes.febrero !== null && antes.coloquio === null && despues.coloquio !== null) return "Ya se registró el coloquio de febrero.";
	if (!confirma && (antes.coloquio !== despues.coloquio || antes.febrero !== despues.febrero)) return "Confirmá el cierre de la recuperación y el turno de coloquio.";
	return null;
}
function estadoNucleo(f) {
	const vigente = f.febrero ?? f.coloquio ?? f.r2 ?? f.r1 ?? f.inicial;
	return {
		vigente,
		estado: vigente === null ? f.ausente ? "Ausente · sin nota" : "Sin nota" : vigente >= 7 ? "Logrado" : f.febrero !== null ? "Pendiente · revisar con dirección" : f.coloquio !== null ? "Pendiente · febrero" : f.r2 !== null ? "Pendiente · coloquio" : f.r1 !== null ? "Pendiente · hasta un recuperatorio más" : "Pendiente · recuperar"
	};
}
function referenciaAnual(columnas, id) {
	const pendientes = [], sinNota = [];
	let total = 0;
	for (const c of columnas) {
		const nota = c.filas[id]?.vigente;
		if (nota == null) sinNota.push(c.nucleo);
		else if (nota < 7) pendientes.push(c.nucleo);
		else total += nota;
	}
	const ambas = new Set(columnas.map((c) => c.etapa)).size === 2;
	return {
		valor: !ambas || pendientes.length || sinNota.length ? null : Math.ceil(total * 2 / columnas.length) / 2,
		pendientes,
		sinNota,
		ambas
	};
}
function notaDeOrigen(n) {
	return n !== null && Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
}
function mismoPadron(ids, filas) {
	const unicos = new Set(ids);
	return ids.length === filas.length && unicos.size === filas.length && filas.every((f) => unicos.delete(f.id));
}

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
	const replicas = {};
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
			if (/^ALERE-SUM-/i.test(item.idnumber ?? "") || /^Alere · (Oral|Evaluación) · .+ · \d{4} #\d+$/u.test(nombre)) replicas[item.id] = item.idnumber || nombre;
			else catalogo.set(item.id, nombre);
			notas[item.id] = nota;
		}
		porAlumno[id] = notas;
	}
	return {
		items: [...catalogo].filter(([id]) => !replicas[id]).map(([id, nombre]) => ({
			id,
			nombre
		})).sort((a, b) => a.nombre.localeCompare(b.nombre, "es") || a.id - b.id),
		porAlumno,
		sinLectura,
		...Object.keys(replicas).length ? { replicas } : {}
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
//#region src/lib/server/services/nucleos.ts
async function autores(acceso, anio) {
	const { curso, usuarioId, edita, gabinete } = acceso;
	const ids = /* @__PURE__ */ new Set();
	if (edita) ids.add(usuarioId);
	if (gabinete) {
		const [config, planillas, evaluaciones] = await Promise.all([
			db.select({ id: criteriosAula.usuarioId }).from(criteriosAula).where(and(eq(criteriosAula.cursoMoodleId, curso.id), eq(criteriosAula.anio, anio))),
			db.selectDistinct({ id: clasesAula.usuarioId }).from(clasesAula).where(and(eq(clasesAula.cursoMoodleId, curso.id), gte(clasesAula.fecha, anio + "-01-01"), lte(clasesAula.fecha, anio + "-12-31"))),
			db.selectDistinct({ id: nucleosAula.usuarioId }).from(nucleosAula).where(and(eq(nucleosAula.cursoMoodleId, curso.id), eq(nucleosAula.anio, anio)))
		]);
		for (const autor of [
			...config,
			...planillas,
			...evaluaciones
		]) ids.add(autor.id);
	}
	if (!ids.size) return [];
	return db.select({
		id: usuarios.id,
		nombre: usuarios.nombre
	}).from(usuarios).where(inArray(usuarios.id, [...ids])).orderBy(usuarios.nombre);
}
var ErrorPlanilla = class extends Error {};
var recargar = "Cambió la planilla. Volvé a abrir la columna antes de guardar.";
function descontarVinculadas(s, columnas) {
	const ids = new Set(columnas.map((c) => c.itemId));
	const items = s.items.filter((i) => !ids.has(i.id));
	const permitidos = new Set(items.map((i) => i.id));
	const porAlumno = {};
	for (const [id, filas] of Object.entries(s.porAlumno)) porAlumno[Number(id)] = Object.fromEntries(Object.entries(filas).filter(([k]) => permitidos.has(Number(k))));
	return {
		items,
		porAlumno,
		sinLectura: s.sinLectura
	};
}
function vista(c, f, id, s) {
	const n = f ? {
		inicial: f.inicial,
		r1: f.r1,
		r2: f.r2,
		coloquio: f.coloquio,
		febrero: f.febrero,
		ausente: f.ausente
	} : { ...vacia };
	const remoto = c.itemId ? s.porAlumno[id]?.[c.itemId] ?? null : null;
	const sinLectura = s.sinLectura.includes(id);
	if (c.tipo === "moodle") {
		if (remoto === null) {
			const sync = sinLectura ? "Sin lectura de Moodle" : f?.referencia ? "Nota de Moodle no disponible" : "Sin nota en Moodle";
			return {
				...vacia,
				ausente: n.ausente,
				origen: null,
				vigente: null,
				estado: n.ausente ? "Ausente" : "Sin nota",
				sync,
				bloqueada: sinLectura || !!f?.referencia
			};
		}
		const directa = notaDeOrigen(remoto);
		n.inicial = directa ?? (f?.referencia === String(remoto) ? n.inicial : null);
		n.ausente = false;
		if (n.r1 !== null && (directa !== null && directa >= 7 || directa === null && n.inicial === null)) return {
			...vacia,
			bloqueada: true,
			origen: remoto,
			vigente: null,
			estado: "Revisar historial",
			sync: "Moodle cambió la nota inicial. Se conservó el recuperatorio en Legajo."
		};
		const revisar = n.inicial === null || validarNotas(n);
		return {
			...n,
			origen: remoto,
			...revisar ? {
				vigente: null,
				estado: "Revisar valoración"
			} : estadoNucleo(n),
			sync: directa === null ? "Moodle · requiere valoración entera" : "Desde Moodle"
		};
	}
	const actual = estadoNucleo(n);
	const sync = actual.vigente === null ? "" : !c.itemId ? f?.intento ? "Envío pendiente" : "Solo Legajo" : sinLectura ? "Sin lectura de Moodle" : remoto === actual.vigente ? "Sincronizada" : remoto !== null && remoto !== f?.enviada ? "Diferencia en Moodle · " + remoto : remoto === null && f?.enviada != null ? "Revisar Moodle" : "Envío pendiente";
	return {
		...n,
		...actual,
		origen: null,
		sync
	};
}
async function columnasDe(cursoId, docente, anio, ids, s) {
	const lista = await db.select().from(nucleosAula).where(and(eq(nucleosAula.usuarioId, docente), eq(nucleosAula.cursoMoodleId, cursoId), eq(nucleosAula.anio, anio))).orderBy(nucleosAula.etapa, nucleosAula.fecha, nucleosAula.id);
	if (!lista.length) return [];
	const filas = await db.select().from(notasNucleo).where(and(inArray(notasNucleo.nucleoId, lista.map((c) => c.id)), inArray(notasNucleo.alumnoId, ids)));
	const previas = new Map(filas.map((f) => [f.nucleoId + "/" + f.alumnoId, f]));
	return lista.map((c) => ({
		id: c.id,
		tipo: c.tipo,
		nucleo: c.nucleo,
		etapa: c.etapa,
		fecha: c.fecha,
		revision: c.revision,
		itemId: c.itemId,
		filas: Object.fromEntries(ids.map((id) => [id, vista(c, previas.get(c.id + "/" + id), id, s)]))
	}));
}
async function guardarNucleo(cursoId, d, s, hoy) {
	return db.transaction(async (tx) => {
		const [previa] = d.id ? await tx.select().from(nucleosAula).where(and(eq(nucleosAula.id, d.id), eq(nucleosAula.usuarioId, d.docente), eq(nucleosAula.cursoMoodleId, cursoId), eq(nucleosAula.anio, d.anio))).for("update") : [];
		if (d.id && !previa || (previa?.revision ?? 0) !== d.revision) throw new ErrorPlanilla(recargar);
		if (previa && (previa.nucleo !== d.nucleo || previa.tipo !== d.tipo || previa.etapa !== d.etapa || previa.fecha !== d.fecha || d.tipo === "moodle" && previa.itemId !== d.itemId)) throw new ErrorPlanilla(recargar);
		if (d.tipo === "moodle" && !s.items.some((i) => i.id === d.itemId)) throw new ErrorPlanilla("La actividad de Moodle no tiene notas disponibles para esta matrícula.");
		if (d.tipo === "moodle" && s.sinLectura.length) throw new ErrorPlanilla("No se pudo consultar toda la actividad en Moodle. Reintentá antes de modificar el núcleo.");
		const revision = d.revision + 1;
		const id = previa?.id ?? (await tx.insert(nucleosAula).values({
			clave: randomUUID(),
			cursoMoodleId: cursoId,
			usuarioId: d.docente,
			anio: d.anio,
			etapa: d.etapa,
			tipo: d.tipo,
			nucleo: d.nucleo,
			fecha: d.fecha,
			itemId: d.itemId,
			revision
		}))[0].insertId;
		const guardadas = previa ? await tx.select().from(notasNucleo).where(eq(notasNucleo.nucleoId, id)).for("update") : [];
		const porId = new Map(guardadas.map((f) => [f.alumnoId, f]));
		const rows = [];
		for (const { id: alumnoId, origen, ...f } of d.filas) {
			const ant = porId.get(alumnoId);
			const remoto = d.itemId ? s.porAlumno[alumnoId]?.[d.itemId] ?? null : null;
			if (d.tipo === "moodle") {
				if (previa && origen !== remoto) throw new ErrorPlanilla("Cambió una nota de Moodle. Recargá para revisar la nueva evidencia.");
				const directa = notaDeOrigen(remoto);
				if (!previa) {
					if (instancias.some((k) => f[k] !== null) || f.ausente) throw new ErrorPlanilla("Primero vinculá la actividad de Moodle.");
					f.inicial = directa;
				} else if (remoto === null && ant?.referencia || ant?.r1 != null && (directa !== null ? directa >= 7 : ant.referencia !== String(remoto))) {
					if (f.ausente || instancias.some((k) => f[k] !== null)) throw new ErrorPlanilla("Una nota de Moodle ya no está disponible.");
					continue;
				} else if (directa !== null && f.inicial !== directa || remoto === null && f.inicial !== null || remoto !== null && f.ausente) throw new ErrorPlanilla("Revisá la nota de origen en Moodle y actualizá la página.");
			}
			const problema = validarCambio(ant ?? vacia, f, d.confirmaColoquio);
			if (problema) throw new ErrorPlanilla(problema);
			if (f.coloquio !== null && hoy < inicioDiciembre(d.anio)) throw new ErrorPlanilla("Todavía no comenzó el turno de diciembre de este ciclo.");
			if (f.febrero !== null && hoy < d.anio + 1 + "-02-01") throw new ErrorPlanilla("El turno de febrero corresponde al año siguiente.");
			const vigente = estadoNucleo(f).vigente;
			rows.push({
				...f,
				alumnoId,
				nucleoId: id,
				referencia: remoto === null ? null : String(remoto),
				intento: d.enviar ? vigente : ant?.intento ?? null,
				actualizado: /* @__PURE__ */ new Date()
			});
		}
		if (previa) await tx.update(nucleosAula).set({ revision }).where(eq(nucleosAula.id, id));
		if (rows.length) await tx.insert(notasNucleo).values(rows).onDuplicateKeyUpdate({ set: {
			inicial: sql`VALUES(inicial)`,
			r1: sql`VALUES(r1)`,
			r2: sql`VALUES(r2)`,
			coloquio: sql`VALUES(coloquio)`,
			febrero: sql`VALUES(febrero)`,
			ausente: sql`VALUES(ausente)`,
			referencia: sql`VALUES(referencia)`,
			intento: sql`VALUES(intento)`,
			actualizado: sql`VALUES(actualizado)`
		} });
		return {
			id,
			revision
		};
	});
}

export { ErrorPlanilla as E, autores as a, estadoNucleo as b, columnasDe as c, descontarVinculadas as d, esquemaNucleo as e, vacia as f, guardarNucleo as g, inicioDiciembre as i, leerSumativas as l, mismoPadron as m, notaDeOrigen as n, referenciaAnual as r, validarCambio as v };
//# sourceMappingURL=nucleos2-CZWU0lsU.js.map
