import { d as db, o as observaciones, n as faltasAlumnos, p as amonestaciones } from './db-BSJL7aQ6.js';
import { m as moodle } from './cursos-Jheg8KQV.js';
import { L as media } from './agrupamientos-DisYRdYD.js';
import { and, inArray, isNull } from 'drizzle-orm';

//#region src/lib/server/services/perfilAlumnos.ts
/** Datos de conducta de legajo (consulta local, rápida). */
async function obtenerConducta(alumnoIds) {
	const result = /* @__PURE__ */ new Map();
	if (alumnoIds.length === 0) return result;
	const [obs, fal, amo] = await Promise.all([
		db.select().from(observaciones).where(and(inArray(observaciones.alumnoMoodleId, alumnoIds), isNull(observaciones.claseId))),
		db.select().from(faltasAlumnos).where(inArray(faltasAlumnos.alumnoMoodleId, alumnoIds)),
		db.select().from(amonestaciones).where(inArray(amonestaciones.alumnoMoodleId, alumnoIds))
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

export { obtenerNotasMoodle as a, obtenerConducta as o };
//# sourceMappingURL=perfilAlumnos-BHvwrq3N.js.map
