import { k as puedeVerCurso, a as alcancePreceptoria, p as puedeEvaluarCurso, d as puedeVerEvidenciasDeGabinete } from './authz-6uEsaCqQ.js';
import { a as listarAlumnosDeCurso, l as listarCursos } from './cursos-B4HrIwrX.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { redirect, error } from '@sveltejs/kit';
import './db-CYp_uZir.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/cursos/[id]/+page.server.ts
var load = async ({ params, locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	const cursoId = Number(params.id);
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, "ID de curso inválido");
	if (!await puedeVerCurso(locals.usuario.usuarioId, cursoId)) error(403, "No tenes permiso para ver este curso");
	const preceptoria = await alcancePreceptoria(locals.usuario.usuarioId);
	const puedePreceptoria = preceptoria === null || preceptoria.includes(cursoId);
	const puedeReincorporar = puedePreceptoria;
	const puedeEvaluar = await puedeEvaluarCurso(locals.usuario.usuarioId, cursoId);
	const puedePromedio = puedeEvaluar || await puedeVerEvidenciasDeGabinete(locals.usuario.usuarioId, cursoId);
	let cursoNombre = `Curso ${cursoId}`;
	try {
		const [alumnos, cursos] = await Promise.all([listarAlumnosDeCurso(cursoId), listarCursos().catch(() => [])]);
		const curso = cursos.find((c) => c.id === cursoId);
		if (curso) cursoNombre = curso.displayname || curso.fullname;
		return {
			alumnos,
			cursoId,
			cursoNombre,
			puedePreceptoria,
			puedeReincorporar,
			puedeEvaluar,
			puedePromedio,
			error: null
		};
	} catch (err) {
		return {
			alumnos: [],
			cursoId,
			cursoNombre,
			puedePreceptoria,
			puedeReincorporar,
			puedeEvaluar,
			puedePromedio,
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
const component = async () => component_cache ??= (await import('./_page.svelte-YWwxCE3n.js')).default;
const server_id = "src/routes/cursos/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/27.H-xnTX59.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/TtiosjUx.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=27-pBO7mR75.js.map
