import { d as db, A as actasAlumnos, B as actas, C as actasAsistentes, F as actasTareas, G as actasVersiones } from './db-DA1orqoS.js';
import { a as alcancePreceptoria, k as esDirectivoOAdmin } from './authz-BzGP6BN0.js';
import { a as padronesDeGestion, e as exigirGestion, d as dentroDelAlcance } from './gestionEscolar-DdwFPDMF.js';
import { error } from '@sveltejs/kit';
import { inArray, eq, desc, and, or } from 'drizzle-orm';
import { z } from 'zod';

//#region src/lib/server/services/actas.ts
var TareaSchema = z.object({
	descripcion: z.string().min(1).max(2e3),
	responsableId: z.number().int().positive().optional(),
	dueDate: z.preprocess((v) => v === "" ? void 0 : v, z.string().date("Fecha inválida").optional())
});
var AsistenteSchema = z.object({
	usuarioId: z.number().int().positive(),
	rol: z.string().max(32).optional()
});
var AlumnoActaSchema = z.object({
	alumnoMoodleId: z.number().int().positive(),
	alumnoNombre: z.string().min(1).max(200)
});
var NuevaActaSchema = z.object({
	cursoMoodleId: z.number().int().positive().optional(),
	fecha: z.string().date("Fecha inválida"),
	titulo: z.string().trim().min(1, "El título es requerido").max(300),
	resumen: z.string().trim().min(1, "El resumen es requerido").max(1e4),
	acuerdos: z.string().max(1e4).optional(),
	asistentes: z.array(AsistenteSchema).max(50).optional().default([]),
	alumnos: z.array(AlumnoActaSchema).max(200).optional().default([]),
	tareas: z.array(TareaSchema).max(50).optional().default([])
});
var EditarActaSchema = z.object({
	titulo: z.string().trim().min(1).max(300).optional(),
	resumen: z.string().trim().min(1).max(1e4).optional(),
	acuerdos: z.string().max(1e4).optional(),
	estado: z.enum(["abierta", "cerrada"]).optional(),
	tareas: z.array(TareaSchema.extend({
		id: z.number().int().positive().optional(),
		estado: z.enum([
			"pendiente",
			"en_progreso",
			"completada"
		]).optional()
	})).max(50).optional()
});
async function crearActa(createdBy, data) {
	await exigirGestion(createdBy);
	if (!dentroDelAlcance(await alcancePreceptoria(createdBy), data.cursoMoodleId)) error(403, "Elegí un curso asignado a tu rol de preceptoría.");
	if (data.cursoMoodleId) {
		const padron = (await padronesDeGestion([data.cursoMoodleId])).get(data.cursoMoodleId);
		if (!padron) error(400, "Curso no disponible.");
		data.alumnos = [...new Set(data.alumnos.map((a) => a.alumnoMoodleId))].map((alumnoMoodleId) => {
			const nombre = padron.get(alumnoMoodleId);
			if (!nombre) error(400, "Revisá la matrícula de los estudiantes seleccionados.");
			return {
				alumnoMoodleId,
				alumnoNombre: nombre.slice(0, 200)
			};
		});
	} else if (data.alumnos.length) error(400, "Elegí el curso de los estudiantes vinculados.");
	const personas = [...new Set([...data.asistentes.map((a) => a.usuarioId), ...data.tareas.flatMap((t) => t.responsableId ? [t.responsableId] : [])])];
	for (const id of personas) if (!dentroDelAlcance(await alcancePreceptoria(id), data.cursoMoodleId)) error(400, "Revisá el personal vinculado al acta.");
	return await db.transaction(async (tx) => {
		const [result] = await tx.insert(actas).values({
			cursoMoodleId: data.cursoMoodleId ?? null,
			fecha: data.fecha,
			titulo: data.titulo,
			resumen: data.resumen,
			acuerdos: data.acuerdos ?? null,
			estado: "abierta",
			createdBy
		});
		const actaId = result.insertId;
		if (data.asistentes.length > 0) await tx.insert(actasAsistentes).values(data.asistentes.map((a) => ({
			actaId,
			usuarioId: a.usuarioId,
			rol: a.rol ?? null
		})));
		if (data.alumnos.length > 0) await tx.insert(actasAlumnos).values(data.alumnos.map((a) => ({
			actaId,
			alumnoMoodleId: a.alumnoMoodleId,
			alumnoNombre: a.alumnoNombre
		})));
		if (data.tareas.length > 0) await tx.insert(actasTareas).values(data.tareas.map((t) => ({
			actaId,
			descripcion: t.descripcion,
			responsableId: t.responsableId ?? null,
			dueDate: t.dueDate ?? null,
			estado: "pendiente"
		})));
		return actaId;
	});
}
async function editarActa(actaId, editadoPor, data) {
	if (!await usuarioPuedeEditarActa(editadoPor, actaId)) error(404, "Acta no encontrada.");
	const responsables = new Set(data.tareas?.flatMap((t) => t.responsableId ? [t.responsableId] : []));
	if (responsables.size) {
		const [actual] = await db.select({ curso: actas.cursoMoodleId }).from(actas).where(eq(actas.id, actaId)).limit(1);
		for (const id of responsables) if (!actual || !dentroDelAlcance(await alcancePreceptoria(id), actual.curso)) error(400, "Revisá el responsable de la tarea.");
	}
	await db.transaction(async (tx) => {
		const [actual] = await tx.select().from(actas).where(eq(actas.id, actaId)).limit(1);
		if (!actual) throw new Error("Acta no encontrada");
		await tx.insert(actasVersiones).values({
			actaId,
			resumen: actual.resumen,
			acuerdos: actual.acuerdos ?? null,
			editadoPor
		});
		const updates = {};
		if (data.titulo !== void 0) updates.titulo = data.titulo;
		if (data.resumen !== void 0) updates.resumen = data.resumen;
		if (data.acuerdos !== void 0) updates.acuerdos = data.acuerdos;
		if (data.estado !== void 0) updates.estado = data.estado;
		if (Object.keys(updates).length > 0) await tx.update(actas).set(updates).where(eq(actas.id, actaId));
		if (data.tareas) for (const tarea of data.tareas) if (tarea.id) await tx.update(actasTareas).set({
			descripcion: tarea.descripcion,
			responsableId: tarea.responsableId ?? null,
			dueDate: tarea.dueDate ?? null,
			estado: tarea.estado ?? "pendiente"
		}).where(and(eq(actasTareas.id, tarea.id), eq(actasTareas.actaId, actaId)));
		else await tx.insert(actasTareas).values({
			actaId,
			descripcion: tarea.descripcion,
			responsableId: tarea.responsableId ?? null,
			dueDate: tarea.dueDate ?? null,
			estado: tarea.estado ?? "pendiente"
		});
	});
}
async function obtenerActaCompleta(id) {
	const [acta] = await db.select().from(actas).where(eq(actas.id, id)).limit(1);
	if (!acta) return null;
	const [asistentes, alumnos, tareas, versiones] = await Promise.all([
		db.select().from(actasAsistentes).where(eq(actasAsistentes.actaId, id)),
		db.select().from(actasAlumnos).where(eq(actasAlumnos.actaId, id)),
		db.select().from(actasTareas).where(eq(actasTareas.actaId, id)),
		db.select().from(actasVersiones).where(eq(actasVersiones.actaId, id)).orderBy(desc(actasVersiones.createdAt)).limit(20)
	]);
	return {
		...acta,
		asistentes,
		alumnos,
		tareas,
		versiones
	};
}
/**
* Autorización a nivel objeto para ver/abrir un acta concreta.
* Directivos y admin ven todas. El resto, solo las que creó o donde figura
* como asistente. Recibe el acta ya cargada (createdBy + asistentes).
*/
async function usuarioPuedeVerActa(usuarioId, acta) {
	if (await esDirectivoOAdmin(usuarioId)) return true;
	if (acta.createdBy !== usuarioId && !acta.asistentes.some((a) => a.usuarioId === usuarioId)) return false;
	const alcance = await alcancePreceptoria(usuarioId);
	if (alcance === null) return true;
	if (!acta.cursoMoodleId || !alcance.includes(acta.cursoMoodleId)) return false;
	const padron = (await padronesDeGestion([acta.cursoMoodleId])).get(acta.cursoMoodleId);
	return !!padron && acta.alumnos.every((a) => padron.has(a.alumnoMoodleId));
}
/**
* Autorización a nivel objeto para EDITAR un acta. Más estricta que ver:
* solo el creador o un directivo/admin. Los asistentes pueden ver, no editar.
*/
async function usuarioPuedeEditarActa(usuarioId, actaId) {
	const a = await obtenerActaCompleta(actaId);
	if (!a) return false;
	if (a.createdBy !== usuarioId) return esDirectivoOAdmin(usuarioId);
	return usuarioPuedeVerActa(usuarioId, a);
}
async function listarActas(filtros) {
	if (filtros.cursosPermitidos?.length === 0) return [];
	const page = Math.max(1, filtros.page ?? 1);
	const limit = Math.min(50, filtros.limit ?? 20);
	const offset = (page - 1) * limit;
	const conditions = [];
	if (filtros.cursosPermitidos) conditions.push(inArray(actas.cursoMoodleId, filtros.cursosPermitidos));
	if (filtros.estado) conditions.push(eq(actas.estado, filtros.estado));
	if (!filtros.verTodas) {
		const idsComoAsistente = db.select({ id: actasAsistentes.actaId }).from(actasAsistentes).where(eq(actasAsistentes.usuarioId, filtros.usuarioId));
		conditions.push(or(eq(actas.createdBy, filtros.usuarioId), inArray(actas.id, idsComoAsistente)));
	}
	return await db.select().from(actas).where(conditions.length ? and(...conditions) : void 0).orderBy(desc(actas.fecha), desc(actas.createdAt)).limit(limit).offset(offset);
}
/** Lista actas incluyendo los alumnos involucrados (para filtrado client-side). */
async function listarActasConAlumnos(filtros) {
	const rows = await listarActas(filtros);
	if (rows.length === 0) return {
		lista: [],
		hayMas: false
	};
	const ids = rows.map((a) => a.id);
	const todosAlumnos = await db.select().from(actasAlumnos).where(inArray(actasAlumnos.actaId, ids));
	const porActa = /* @__PURE__ */ new Map();
	for (const a of todosAlumnos) {
		if (!porActa.has(a.actaId)) porActa.set(a.actaId, []);
		porActa.get(a.actaId).push(a);
	}
	const lista = rows.map((a) => ({
		...a,
		alumnos: porActa.get(a.id) ?? []
	}));
	if (!filtros.cursosPermitidos) return {
		lista,
		hayMas: rows.length === 20
	};
	const padrones = await padronesDeGestion(rows.map((a) => a.cursoMoodleId));
	return {
		lista: lista.filter((a) => {
			const padron = a.cursoMoodleId && padrones.get(a.cursoMoodleId);
			return padron && a.alumnos.every((alumno) => padron.has(alumno.alumnoMoodleId));
		}),
		hayMas: rows.length === 20
	};
}

export { EditarActaSchema as E, NuevaActaSchema as N, usuarioPuedeEditarActa as a, crearActa as c, editarActa as e, listarActasConAlumnos as l, obtenerActaCompleta as o, usuarioPuedeVerActa as u };
//# sourceMappingURL=actas-CR_lNEUF.js.map
