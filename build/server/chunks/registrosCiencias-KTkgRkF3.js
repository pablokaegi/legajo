import { d as db, f as aulaOrales, I as fichasApoyo } from './db-CYp_uZir.js';
import { and, eq, inArray } from 'drizzle-orm';

//#region src/lib/server/services/registrosCiencias.ts
async function leerRegistrosCiencias(cursoId, tareaId, ids) {
	if (!ids.length) return {
		orales: [],
		fichas: []
	};
	const [orales, fichas] = await Promise.all([Number.isSafeInteger(tareaId) && tareaId > 0 ? db.select({
		alumnoMoodleId: aulaOrales.alumnoMoodleId,
		estado: aulaOrales.estado,
		versionRubrica: aulaOrales.versionRubrica,
		caudales: aulaOrales.caudales,
		unidades: aulaOrales.unidades,
		justificacion: aulaOrales.justificacion,
		apoyo: aulaOrales.apoyo
	}).from(aulaOrales).where(and(eq(aulaOrales.cursoMoodleId, cursoId), eq(aulaOrales.tareaMoodleId, tareaId), inArray(aulaOrales.alumnoMoodleId, ids))).catch(() => null) : null, db.select({
		alumnoMoodleId: fichasApoyo.alumnoMoodleId,
		ajuste: fichasApoyo.ajuste,
		ofrecido: fichasApoyo.ofrecido,
		decision: fichasApoyo.decision,
		revision: fichasApoyo.revision
	}).from(fichasApoyo).where(and(eq(fichasApoyo.cursoMoodleId, cursoId), inArray(fichasApoyo.alumnoMoodleId, ids))).catch(() => null)]);
	return {
		orales,
		fichas
	};
}

export { leerRegistrosCiencias as l };
//# sourceMappingURL=registrosCiencias-KTkgRkF3.js.map
