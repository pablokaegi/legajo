import { g as gabineteCasos } from './db-Bk76sgpo.js';
import { b as esGabineteOAdmin, c as alcanceGabinete, d as puedeVerEvidenciasDeGabinete } from './authz-D4TK62D7.js';
import { a as listarCursos, b as listarAlumnosDeCurso } from './cursos-DB7h8uV_.js';
import { redirect, error } from '@sveltejs/kit';
import { and, eq, inArray, or, sql } from 'drizzle-orm';

//#region src/lib/server/gabinete/acceso.ts
async function exigirGabinete(usuario) {
	if (!usuario) throw redirect(303, "/auth");
	if (!await esGabineteOAdmin(usuario.usuarioId)) error(403, "El gabinete psicopedagógico es de acceso reservado.");
	return usuario.usuarioId;
}
async function padrones(ids) {
	const cursos = (await listarCursos(true).catch(() => error(503, "No se pudo consultar el catálogo de Moodle."))).filter((c) => ids === null || ids.includes(c.id));
	const resultado = [];
	for (let i = 0; i < cursos.length; i += 4) resultado.push(...await Promise.all(cursos.slice(i, i + 4).map(async (c) => {
		const alumnos = await listarAlumnosDeCurso(c.id).catch(() => error(503, "No se pudo verificar la matrícula en Moodle."));
		return {
			id: c.id,
			nombre: c.displayname || c.fullname,
			alumnos: alumnos.map((a) => ({
				id: a.id,
				nombre: a.fullname
			}))
		};
	})));
	return resultado;
}
async function ambitoCasos(usuarioId) {
	const ids = await alcanceGabinete(usuarioId);
	return ids === null ? null : padrones(ids);
}
async function cursoGabinete(usuarioId, id) {
	if (!await puedeVerEvidenciasDeGabinete(usuarioId, id)) error(403, "Curso fuera del alcance de tu gabinete.");
	const [curso] = await padrones([id]);
	if (!curso) error(404, "Curso no disponible.");
	return curso;
}
async function matriculasGabinete(usuarioId, alumnoId) {
	const ids = await alcanceGabinete(usuarioId);
	const cursos = (await padrones(ids)).filter((c) => c.alumnos.some((a) => a.id === alumnoId));
	if (!cursos.length) error(403, "El estudiante no figura en el padrón activo de tu gabinete.");
	return {
		cursos,
		nombre: cursos[0].alumnos.find((a) => a.id === alumnoId).nombre,
		ambito: ids === null ? null : cursos
	};
}
function filtroCasos(ambito) {
	if (ambito === null) return void 0;
	const reglas = ambito.filter((c) => c.alumnos.length > 0).map((c) => and(eq(gabineteCasos.cursoMoodleId, c.id), inArray(gabineteCasos.alumnoMoodleId, c.alumnos.map((a) => a.id))));
	return reglas.length ? or(...reglas) : sql`1 = 0`;
}

export { ambitoCasos as a, cursoGabinete as c, exigirGabinete as e, filtroCasos as f, matriculasGabinete as m };
//# sourceMappingURL=acceso-B4bzULoW.js.map
