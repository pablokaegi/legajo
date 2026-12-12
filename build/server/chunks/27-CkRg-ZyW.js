import { l as puedeVerNotasCurso } from './authz-BzGP6BN0.js';
import { a as listarAlumnosDeCurso, l as listarCursos, m as moodle } from './cursos-DeIH_P4j.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { redirect, error } from '@sveltejs/kit';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/cursos/[id]/alumnos/[alumnoId]/notas/+page.server.ts
var load = async ({ params, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	const courseId = Number(params.id);
	const userId = Number(params.alumnoId);
	if (![courseId, userId].every((id) => Number.isSafeInteger(id) && id > 0)) error(400, "IDs inválidos");
	if (!await puedeVerNotasCurso(locals.usuario.usuarioId, courseId, userId)) error(403, "No tenés permiso para ver estas notas");
	const [alumnos, cursos] = await Promise.all([listarAlumnosDeCurso(courseId).catch(() => null), listarCursos().catch(() => [])]);
	if (alumnos === null) error(503, "No se pudo verificar la matrícula en Moodle.");
	const alumno = alumnos.find((a) => a.id === userId);
	if (!alumno) error(404, "El alumno no pertenece al curso.");
	const alumnoNombre = alumno.fullname;
	const curso = cursos.find((c) => c.id === courseId);
	const cursoNombre = curso ? curso.displayname || curso.fullname : `Curso ${courseId}`;
	try {
		return {
			grades: await moodle.getGradeItems(courseId, userId),
			courseId,
			userId,
			alumnoNombre,
			cursoNombre,
			error: null
		};
	} catch (err) {
		return {
			grades: null,
			courseId,
			userId,
			alumnoNombre,
			cursoNombre,
			error: toMoodleErrorMessage(err)
		};
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 27;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CfX11h5c.js')).default;
const server_id = "src/routes/cursos/[id]/alumnos/[alumnoId]/notas/+page.server.ts";
const imports = ["_app/immutable/nodes/27.X17bJReG.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=27-CkRg-ZyW.js.map
