import { d as db, q as observaciones, t as faltasAlumnos, w as faltas, x as amonestaciones } from './db-CYp_uZir.js';
import { l as listarCursos, a as listarAlumnosDeCurso, m as moodle } from './cursos-B4HrIwrX.js';
import { L as media } from './agrupamientos-Bwbr8yw9.js';
import { error } from '@sveltejs/kit';
import { and, eq, inArray, isNull } from 'drizzle-orm';

//#region src/lib/server/services/perfilAlumnos.ts
/** Un fallo de Moodle no habilita reconstruir el padrón a partir de votos históricos. */
async function matriculaComprobada(cursoId) {
	const [cursos, alumnos] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(cursoId)]).catch(() => error(503, "No se pudo verificar el curso y su matrícula."));
	if (!cursos.some((c) => c.id === cursoId)) error(404, "Curso no disponible.");
	return alumnos;
}
/** Solo indicadores numéricos del curso autorizado. No consultar textos ni faltas internas. */
async function obtenerConducta(cursoId, alumnoIds) {
	const result = /* @__PURE__ */ new Map();
	if (alumnoIds.length === 0) return result;
	const [obs, fal, amo] = await Promise.all([
		db.select({
			alumnoMoodleId: observaciones.alumnoMoodleId,
			actitud: observaciones.actitud,
			participacion: observaciones.participacion,
			tareaCompleta: observaciones.tareaCompleta
		}).from(observaciones).where(and(eq(observaciones.cursoMoodleId, cursoId), inArray(observaciones.alumnoMoodleId, alumnoIds), isNull(observaciones.claseId))),
		db.select({ alumnoMoodleId: faltasAlumnos.alumnoMoodleId }).from(faltasAlumnos).innerJoin(faltas, eq(faltas.id, faltasAlumnos.faltaId)).where(and(eq(faltas.cursoMoodleId, cursoId), eq(faltas.visibilidad, "publica"), inArray(faltasAlumnos.alumnoMoodleId, alumnoIds))),
		db.select({ alumnoMoodleId: amonestaciones.alumnoMoodleId }).from(amonestaciones).where(and(eq(amonestaciones.cursoMoodleId, cursoId), inArray(amonestaciones.alumnoMoodleId, alumnoIds)))
	]);
	for (const id of alumnoIds) {
		const o = obs.filter((x) => x.alumnoMoodleId === id);
		const actitudes = o.map((x) => x.actitud).filter((n) => n != null);
		const participaciones = o.map((x) => x.participacion).filter((n) => n != null);
		const tareas = o.map((x) => x.tareaCompleta).filter((b) => b != null);
		result.set(id, {
			actitud: actitudes.length ? Math.round(media(actitudes) * 10) / 10 : null,
			participacion: participaciones.length ? Math.round(media(participaciones) * 10) / 10 : null,
			tareasOk: tareas.length ? Math.round(tareas.filter(Boolean).length / tareas.length * 100) : null,
			observacionesCount: o.length,
			faltas: fal.filter((x) => x.alumnoMoodleId === id).length,
			amonestaciones: amo.filter((x) => x.alumnoMoodleId === id).length
		});
	}
	return result;
}
/**
* Notas académicas desde Moodle (nota total del curso, 0-100).
* Hace una llamada al web service por alumno: usar sólo cuando se necesita.
*/
async function obtenerNotasMoodle(cursoId, alumnoIds) {
	const result = /* @__PURE__ */ new Map();
	for (const id of alumnoIds) try {
		const total = (await moodle.getGradeItems(cursoId, id)).gradeitems.find((it) => it.itemtype === "course" && !it.gradeishidden && !it.gradehiddenbydate && !it.gradeneedsupdate);
		result.set(id, total?.gradepercent ?? null);
	} catch {
		result.set(id, null);
	}
	return result;
}

export { obtenerNotasMoodle as a, matriculaComprobada as m, obtenerConducta as o };
//# sourceMappingURL=perfilAlumnos-Ctjsk3rF.js.map
