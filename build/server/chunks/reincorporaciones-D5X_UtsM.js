import { F as reincorporaciones, d as db } from './db-BXRCDKqj.js';
import { a as alcancePreceptoria, k as esDirectivoOAdmin } from './authz-4BoVVYTN.js';
import { e as exigirGestion, r as registrosEnMatricula, f as enlaceDeRespaldo, v as verificarVinculados, g as faltaVinculable } from './gestionEscolar-Dw1PUwQK.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { o as obtenerFaltaConAlumnos } from './faltas-BhT-KwjJ.js';
import { error } from '@sveltejs/kit';
import { inArray, eq, like, and, desc, isNull } from 'drizzle-orm';
import { z } from 'zod';

//#region src/lib/server/services/reincorporaciones.ts
var datos = z.object({
	cursoMoodleId: z.number().int().positive(),
	fechaReincorporacion: z.string().date("Fecha inválida").refine((f) => f <= hoyCordoba(), "La fecha no puede ser futura."),
	observaciones: z.string().trim().max(3e3).optional(),
	documentoUrl: z.string().trim().max(500).refine(enlaceDeRespaldo, "Usá un enlace HTTPS sin credenciales.").optional(),
	linkedFaltaId: z.number().int().positive().optional()
});
var estudiante = z.object({ alumnoMoodleId: z.number().int().positive() });
var NuevaReincorporacionSchema = datos.merge(estudiante);
var SolicitudesSchema = datos.extend({ alumnos: z.array(estudiante).min(1).max(500) });
var ResolucionSchema = z.string().trim().min(1).max(200);
async function solicitarReincorporaciones(preceptorId, data) {
	await exigirGestion(preceptorId);
	const { cursoMoodleId, fechaReincorporacion, observaciones, documentoUrl, linkedFaltaId } = data;
	const ids = data.alumnos.map((a) => a.alumnoMoodleId);
	const alumnos = await verificarVinculados(preceptorId, ids, cursoMoodleId);
	if (linkedFaltaId) {
		if (!faltaVinculable(await obtenerFaltaConAlumnos(linkedFaltaId), cursoMoodleId, ids, fechaReincorporacion)) error(400, "Verificá el curso, los estudiantes y la fecha de la falta vinculada.");
	}
	const [result] = await db.insert(reincorporaciones).values(alumnos.map((a) => ({
		...a,
		cursoMoodleId,
		fechaReincorporacion,
		observaciones,
		documentoUrl,
		linkedFaltaId,
		preceptorId
	})));
	return {
		id: result.insertId,
		total: alumnos.length
	};
}
async function autorizarReincorporacion(usuarioId, id, resolucion) {
	if (!await esDirectivoOAdmin(usuarioId)) error(403, "Solo Dirección puede confirmar una reincorporación.");
	const [r] = await db.select().from(reincorporaciones).where(eq(reincorporaciones.id, id)).limit(1);
	if (!r?.cursoMoodleId || r.autorizadoPor !== null || r.resolucion !== null) return false;
	await verificarVinculados(usuarioId, [r.alumnoMoodleId], r.cursoMoodleId);
	const [resultado] = await db.update(reincorporaciones).set({
		autorizadoPor: usuarioId,
		resolucion: ResolucionSchema.parse(resolucion)
	}).where(and(eq(reincorporaciones.id, id), eq(reincorporaciones.cursoMoodleId, r.cursoMoodleId), eq(reincorporaciones.alumnoMoodleId, r.alumnoMoodleId), isNull(reincorporaciones.autorizadoPor), isNull(reincorporaciones.resolucion)));
	return resultado.affectedRows === 1;
}
async function listarReincorporaciones(usuarioId, filtros) {
	await exigirGestion(usuarioId);
	const alcance = await alcancePreceptoria(usuarioId);
	if (alcance?.length === 0) return {
		lista: [],
		hayMas: false
	};
	const condiciones = [];
	if (alcance) condiciones.push(inArray(reincorporaciones.cursoMoodleId, alcance));
	if (filtros.cursoMoodleId) condiciones.push(eq(reincorporaciones.cursoMoodleId, filtros.cursoMoodleId));
	if (filtros.alumnoMoodleId) condiciones.push(eq(reincorporaciones.alumnoMoodleId, filtros.alumnoMoodleId));
	if (filtros.alumnoQ) condiciones.push(like(reincorporaciones.alumnoNombre, `%${filtros.alumnoQ}%`));
	const registros = await db.select().from(reincorporaciones).where(and(...condiciones)).orderBy(desc(reincorporaciones.fechaReincorporacion), desc(reincorporaciones.id)).limit(21).offset((filtros.page - 1) * 20);
	return {
		lista: (await registrosEnMatricula(registros.slice(0, 20), alcance)).map((r) => ({
			...r,
			documentoUrl: enlaceDeRespaldo(r.documentoUrl) ? r.documentoUrl : null
		})),
		hayMas: registros.length > 20
	};
}

export { NuevaReincorporacionSchema as N, ResolucionSchema as R, SolicitudesSchema as S, autorizarReincorporacion as a, listarReincorporaciones as l, solicitarReincorporaciones as s };
//# sourceMappingURL=reincorporaciones-D5X_UtsM.js.map
