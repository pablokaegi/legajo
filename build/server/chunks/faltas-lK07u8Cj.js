import { d as db, x as faltas, n as faltasAlumnos } from './db-DA1orqoS.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { inArray, eq, and, or, like, desc } from 'drizzle-orm';
import { z } from 'zod';

//#region src/lib/server/services/faltas.ts
var AlumnoFaltaSchema = z.object({
	alumnoMoodleId: z.number().int().positive(),
	alumnoNombre: z.string().min(1).max(200),
	nota: z.string().max(1e3).optional()
});
var NuevaFaltaSchema = z.object({
	fecha: z.string().date("Fecha inválida").refine((f) => f <= hoyCordoba(), "La fecha no puede ser futura"),
	tipo: z.enum([
		"ausente",
		"retraso",
		"salida_anticipada",
		"otra"
	]),
	descripcion: z.string().max(2e3).optional(),
	cursoMoodleId: z.number().int().positive(),
	cursoNombre: z.string().min(1).max(200),
	alumnos: z.array(AlumnoFaltaSchema).min(1, "Seleccioná al menos un alumno").max(500),
	estado: z.enum(["registrada", "confirmada"]).default("registrada"),
	visibilidad: z.enum(["publica", "interna"]).default("publica")
});
async function crearFalta(preceptorId, data) {
	return await db.transaction(async (tx) => {
		const [result] = await tx.insert(faltas).values({
			fecha: data.fecha,
			tipo: data.tipo,
			descripcion: data.descripcion ?? null,
			preceptorId,
			cursoMoodleId: data.cursoMoodleId,
			cursoNombre: data.cursoNombre,
			estado: data.estado,
			visibilidad: data.visibilidad
		});
		const faltaId = result.insertId;
		await tx.insert(faltasAlumnos).values(data.alumnos.map((a) => ({
			faltaId,
			alumnoMoodleId: a.alumnoMoodleId,
			alumnoNombre: a.alumnoNombre,
			nota: a.nota ?? null
		})));
		return faltaId;
	});
}
async function listarFaltas(filtros) {
	if (filtros.cursosPermitidos?.length === 0) return [];
	const page = Math.max(1, filtros.page ?? 1);
	const limit = Math.min(100, filtros.limit ?? 20);
	const offset = (page - 1) * limit;
	const conditions = [];
	if (filtros.preceptorId) conditions.push(eq(faltas.preceptorId, filtros.preceptorId));
	if (filtros.cursoMoodleId) conditions.push(eq(faltas.cursoMoodleId, filtros.cursoMoodleId));
	if (filtros.cursosPermitidos) conditions.push(inArray(faltas.cursoMoodleId, filtros.cursosPermitidos));
	if (filtros.cursosInternos !== null) {
		const publica = eq(faltas.visibilidad, "publica");
		conditions.push(filtros.cursosInternos?.length ? or(publica, inArray(faltas.cursoMoodleId, filtros.cursosInternos)) : publica);
	}
	if (filtros.cursoQ) conditions.push(like(faltas.cursoNombre, `%${filtros.cursoQ}%`));
	if (filtros.alumnoQ || filtros.alumnoMoodleId) {
		const seleccion = db.select({ faltaId: faltasAlumnos.faltaId }).from(faltasAlumnos).where(and(filtros.alumnoQ ? like(faltasAlumnos.alumnoNombre, `%${filtros.alumnoQ}%`) : void 0, filtros.alumnoMoodleId ? eq(faltasAlumnos.alumnoMoodleId, filtros.alumnoMoodleId) : void 0));
		conditions.push(inArray(faltas.id, seleccion));
	}
	let query = db.select().from(faltas).orderBy(desc(faltas.fecha), desc(faltas.createdAt)).limit(limit).offset(offset);
	if (conditions.length > 0) query = query.where(and(...conditions));
	return await query;
}
async function confirmarFalta(id, cursoMoodleId) {
	const [resultado] = await db.update(faltas).set({
		estado: "confirmada",
		updatedAt: /* @__PURE__ */ new Date()
	}).where(and(eq(faltas.id, id), eq(faltas.cursoMoodleId, cursoMoodleId), eq(faltas.estado, "registrada")));
	return resultado.affectedRows === 1;
}
async function listarFaltasConAlumnos(filtros) {
	const rows = await listarFaltas(filtros);
	if (rows.length === 0) return [];
	const ids = rows.map((f) => f.id);
	const todosAlumnos = await db.select().from(faltasAlumnos).where(inArray(faltasAlumnos.faltaId, ids));
	const porFalta = /* @__PURE__ */ new Map();
	for (const a of todosAlumnos) {
		if (!porFalta.has(a.faltaId)) porFalta.set(a.faltaId, []);
		porFalta.get(a.faltaId).push(a);
	}
	return rows.map((f) => ({
		...f,
		alumnos: porFalta.get(f.id) ?? []
	}));
}
async function obtenerFaltaConAlumnos(id) {
	const [falta] = await db.select().from(faltas).where(eq(faltas.id, id)).limit(1);
	if (!falta) return null;
	const alumnos = await db.select().from(faltasAlumnos).where(eq(faltasAlumnos.faltaId, id));
	return {
		...falta,
		alumnos
	};
}

export { NuevaFaltaSchema as N, crearFalta as a, confirmarFalta as c, listarFaltasConAlumnos as l, obtenerFaltaConAlumnos as o };
//# sourceMappingURL=faltas-lK07u8Cj.js.map
