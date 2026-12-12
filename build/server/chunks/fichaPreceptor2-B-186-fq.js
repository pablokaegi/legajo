import { a as alcancePreceptoria, u as puedeGestionarPreceptoriaCurso } from './authz-4BoVVYTN.js';
import { l as listarCursos, a as listarAlumnosDeCurso, v as verificarAlumnosDelCurso } from './cursos-Cl1U5tVE.js';
import { e as exigirGestion } from './gestionEscolar-Dw1PUwQK.js';
import { redirect, error } from '@sveltejs/kit';

//#region src/lib/server/services/fichaPreceptor.ts
function idValido(s) {
	if (typeof s !== "string" || !/^[1-9]\d{0,15}$/.test(s) || !Number.isSafeInteger(Number(s))) error(400, "Identificador inválido.");
	return Number(s);
}
async function fichaPreceptor(uid, url) {
	if (!uid) redirect(303, "/auth");
	await exigirGestion(uid);
	const alcance = await alcancePreceptoria(uid);
	const cursos = (await listarCursos().catch(() => error(503, "No se pudieron consultar los cursos de Moodle."))).filter((c) => !alcance || alcance.includes(c.id)).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	}));
	const parametro = url.searchParams.get("curso");
	const alumnoId = url.searchParams.get("alumno");
	if (alumnoId && !parametro) error(400, "Indicá el curso del estudiante.");
	const cursoId = parametro === null ? cursos[0]?.id : idValido(parametro);
	const curso = cursos.find((c) => c.id === cursoId);
	if (parametro !== null && !curso) error(403, "Curso no disponible para tu cuenta.");
	const alumnos = (curso ? await listarAlumnosDeCurso(curso.id).catch(() => error(503, "No fue posible verificar la matrícula en Moodle.")) : []).map((a) => ({
		id: a.id,
		nombre: a.fullname
	}));
	const id = alumnoId === null ? null : idValido(alumnoId);
	const alumno = alumnos.find((a) => a.id === id);
	if (alumnoId !== null && !alumno) error(403, "El estudiante no figura en la matrícula activa del curso.");
	return {
		cursos,
		curso,
		alumnos,
		alumno
	};
}
async function comprobarAsiento(uid, cursoId, alumnoId) {
	await exigirGestion(uid);
	if (!await puedeGestionarPreceptoriaCurso(uid, cursoId)) error(403, "Curso no autorizado.");
	if (!await verificarAlumnosDelCurso(cursoId, [alumnoId]).catch(() => error(503, "No se pudo verificar la matrícula activa en Moodle."))) error(403, "No hay matrícula vigente en el curso.");
}

export { comprobarAsiento as c, fichaPreceptor as f, idValido as i };
//# sourceMappingURL=fichaPreceptor2-B-186-fq.js.map
