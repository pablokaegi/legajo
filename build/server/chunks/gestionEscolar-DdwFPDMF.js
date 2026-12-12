import { a as alcancePreceptoria, e as esPreceptorODirectivo } from './authz-BzGP6BN0.js';
import { l as listarCursos, a as listarAlumnosDeCurso, b as listarCursosPreceptoria } from './cursos-DeIH_P4j.js';
import { error } from '@sveltejs/kit';

//#region src/lib/server/services/reglasPreceptoria.ts
function dentroDelAlcance(alcance, curso) {
	return alcance === null || curso != null && alcance.includes(curso);
}
function idEscolar(valor) {
	if (valor === null || !/^[1-9]\d*$/.test(valor)) return null;
	const id = Number(valor);
	return Number.isSafeInteger(id) ? id : null;
}
function faltaVinculable(falta, curso, alumnos, fecha) {
	if (!falta || !alumnos.length || falta.cursoMoodleId !== curso || falta.fecha > fecha) return false;
	const presentes = new Set(falta.alumnos.map((a) => a.alumnoMoodleId));
	return alumnos.every((id) => presentes.has(id));
}
function enlaceDeRespaldo(url) {
	if (!url) return false;
	try {
		const u = new URL(url);
		return u.protocol === "https:" && !u.username && !u.password;
	} catch {
		return false;
	}
}
//#endregion
//#region src/lib/server/services/gestionEscolar.ts
async function exigirGestion(usuarioId) {
	if (!await esPreceptorODirectivo(usuarioId)) error(403, "Esta sección es solo para preceptoría y dirección.");
}
async function verificarVinculados(usuarioId, ids, cursoId) {
	const pendientes = new Set(ids);
	if (!ids.length) return [];
	if (ids.length > 500 || ids.some((id) => !Number.isSafeInteger(id) || id < 1)) error(400, "Selección inválida.");
	const alcance = await alcancePreceptoria(usuarioId);
	const cursos = await listarCursos().catch(() => error(503, "No se pudieron verificar los cursos en Moodle."));
	const alumnos = [];
	for (const curso of cursos) {
		if (cursoId !== void 0 && curso.id !== cursoId || alcance && !alcance.includes(curso.id)) continue;
		const padron = await listarAlumnosDeCurso(curso.id).catch(() => error(503, "No se pudo verificar la matrícula en Moodle."));
		for (const alumno of padron) if (pendientes.delete(alumno.id)) alumnos.push({
			alumnoMoodleId: alumno.id,
			alumnoNombre: alumno.fullname.trim().slice(0, 200)
		});
		if (!pendientes.size) return alumnos;
	}
	error(403, "Verificá la matrícula y el curso asignado a tu cuenta.");
}
function parametroId(url, parametro) {
	if (!url.searchParams.has(parametro)) return void 0;
	const id = idEscolar(url.searchParams.get(parametro));
	if (id === null) error(400, "Identificador inválido.");
	return id;
}
function paginaEscolar(url) {
	const page = parametroId(url, "page") ?? 1;
	if (page > 1e6) error(400, "Página inválida.");
	return page;
}
async function cursosGestion(usuarioId) {
	await exigirGestion(usuarioId);
	const alcance = await alcancePreceptoria(usuarioId);
	const cursos = await listarCursosPreceptoria().catch(() => error(503, "No se pudieron consultar los cursos en Moodle."));
	return {
		institucional: alcance === null,
		cursos: cursos.filter((c) => dentroDelAlcance(alcance, c.id)).map(({ id, fullname, displayname, shortname }) => ({
			id,
			fullname,
			displayname,
			shortname
		}))
	};
}
async function preseleccionGestion(usuarioId, url) {
	const { cursos } = await cursosGestion(usuarioId);
	const cursoId = parametroId(url, "cursoId");
	if (!cursoId) return {
		cursos,
		preselect: null
	};
	const curso = cursos.find((c) => c.id === cursoId);
	if (!curso) error(403, "Elegí un curso asignado a tu rol de preceptoría.");
	const raw = url.searchParams.get("alumnos") ?? url.searchParams.get("alumnoId");
	if (!raw) return {
		cursos,
		preselect: null
	};
	const alumnos = await verificarVinculados(usuarioId, raw.split(",").map((id) => idEscolar(id) ?? 0), cursoId);
	return {
		cursos,
		preselect: {
			cursoId,
			cursoNombre: curso.displayname || curso.fullname,
			alumnos: alumnos.map((a) => ({
				id: a.alumnoMoodleId,
				fullname: a.alumnoNombre
			}))
		}
	};
}
async function padronesDeGestion(cursos) {
	const ids = [...new Set(cursos.filter((c) => c !== null))];
	const padrones = /* @__PURE__ */ new Map();
	if (!ids.length) return padrones;
	const activos = new Set((await listarCursos().catch(() => error(503, "No se pudieron verificar los cursos en Moodle."))).map((c) => c.id));
	for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(async (id) => {
		if (!activos.has(id)) return;
		const alumnos = await listarAlumnosDeCurso(id).catch(() => error(503, "No se pudo verificar la matrícula en Moodle."));
		padrones.set(id, new Map(alumnos.map((a) => [a.id, a.fullname.trim()])));
	}));
	return padrones;
}
async function registrosEnMatricula(registros, alcance) {
	if (!alcance) return registros;
	const filas = registros.filter((r) => dentroDelAlcance(alcance, r.cursoMoodleId));
	const padrones = await padronesDeGestion(filas.map((r) => r.cursoMoodleId));
	return filas.flatMap((r) => {
		const alumnoNombre = r.cursoMoodleId && padrones.get(r.cursoMoodleId)?.get(r.alumnoMoodleId);
		return alumnoNombre ? [{
			...r,
			alumnoNombre
		}] : [];
	});
}

export { padronesDeGestion as a, preseleccionGestion as b, cursosGestion as c, dentroDelAlcance as d, exigirGestion as e, enlaceDeRespaldo as f, faltaVinculable as g, parametroId as h, idEscolar as i, paginaEscolar as p, registrosEnMatricula as r, verificarVinculados as v };
//# sourceMappingURL=gestionEscolar-DdwFPDMF.js.map
