import { k as puedeVerCurso } from './authz-DlvN1z8g.js';
import { a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { json } from '@sveltejs/kit';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/api/moodle/cursos/[id]/alumnos/+server.ts
var GET = async ({ params, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	const cursoId = Number(params.id);
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return json({ error: "ID de curso invalido" }, { status: 400 });
	if (!await puedeVerCurso(locals.usuario.usuarioId, cursoId)) return json({ error: "No autorizado" }, { status: 403 });
	try {
		return json(await listarAlumnosDeCurso(cursoId));
	} catch (err) {
		return json({ error: toMoodleErrorMessage(err) }, { status: 503 });
	}
};

export { GET };
//# sourceMappingURL=_server.ts-Bv3qGz1z.js.map
