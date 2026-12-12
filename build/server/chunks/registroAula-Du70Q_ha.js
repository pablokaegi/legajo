import { d as db, w as faltasAlumnos, x as faltas } from './db-EpmJEgiT.js';
import { p as puedeEvaluarCurso, d as puedeVerEvidenciasDeGabinete } from './authz-DlvN1z8g.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { redirect, error } from '@sveltejs/kit';
import { sql, eq, and, inArray, gte, lte } from 'drizzle-orm';

//#region src/lib/server/services/registroAula.ts
async function accesoAula(uid, cursoId, soloEdicion = false) {
	if (!uid) redirect(303, "/auth");
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido.");
	const edita = await puedeEvaluarCurso(uid, cursoId);
	const gabinete = !soloEdicion && await puedeVerEvidenciasDeGabinete(uid, cursoId);
	if (!edita && !gabinete) error(403, "Sin permiso para evaluar en este curso.");
	const [cursos, matricula] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(cursoId)]).catch(() => error(503, "No se pudo verificar la matrícula con Moodle. Volvé a intentar."));
	const c = cursos.find((c) => c.id === cursoId);
	if (!c) error(404, "Curso no disponible.");
	return {
		usuarioId: uid,
		curso: {
			id: cursoId,
			nombre: (c.displayname || c.fullname).trim().slice(0, 200)
		},
		alumnos: matricula.map((a) => ({
			id: a.id,
			nombre: a.fullname.trim().slice(0, 200)
		})),
		edita,
		gabinete
	};
}
async function asistenciaCurso(cursoId, desde, hasta) {
	const datos = await db.select({
		fecha: sql`date_format(${faltas.fecha}, '%Y-%m-%d')`,
		tipo: faltas.tipo,
		id: faltasAlumnos.alumnoMoodleId
	}).from(faltas).innerJoin(faltasAlumnos, eq(faltasAlumnos.faltaId, faltas.id)).where(and(eq(faltas.cursoMoodleId, cursoId), eq(faltas.visibilidad, "publica"), inArray(faltas.tipo, ["ausente", "retraso"]), gte(faltas.fecha, desde), lte(faltas.fecha, hasta)));
	const ausentes = /* @__PURE__ */ new Set(), tarde = /* @__PURE__ */ new Set();
	for (const d of datos) (d.tipo === "ausente" ? ausentes : tarde).add(d.fecha + "/" + d.id);
	return {
		ausentes,
		tarde
	};
}
function leerFormulario(form, clave) {
	const valor = form.get(clave);
	if (typeof valor !== "string" || valor.length > 12e4) return null;
	try {
		return JSON.parse(valor);
	} catch {
		return null;
	}
}
function numeroFormulario(form, clave) {
	const valor = form.get(clave);
	return typeof valor === "string" && /^\d{1,9}$/.test(valor) ? Number(valor) : -1;
}
function conflicto(err) {
	const causa = err?.cause ?? err;
	return ["ER_DUP_ENTRY", "ER_LOCK_DEADLOCK"].includes(String(causa?.code));
}

export { accesoAula as a, asistenciaCurso as b, conflicto as c, leerFormulario as l, numeroFormulario as n };
//# sourceMappingURL=registroAula-Du70Q_ha.js.map
