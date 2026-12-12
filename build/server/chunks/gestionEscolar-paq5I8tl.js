import { f as esPreceptorODirectivo, g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { a as listarCursos, b as listarAlumnosDeCurso } from './cursos-DB7h8uV_.js';
import { error } from '@sveltejs/kit';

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

export { exigirGestion as e, verificarVinculados as v };
//# sourceMappingURL=gestionEscolar-paq5I8tl.js.map
