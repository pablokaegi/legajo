import { q as cursosVisiblesPara } from './authz-D4TK62D7.js';
import { a as listarCursos } from './cursos-DB7h8uV_.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { json } from '@sveltejs/kit';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/api/moodle/cursos/+server.ts
var GET = async ({ locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	try {
		return json(await cursosVisiblesPara(locals.usuario.usuarioId, await listarCursos()));
	} catch (err) {
		return json({ error: toMoodleErrorMessage(err) }, { status: 503 });
	}
};

export { GET };
//# sourceMappingURL=_server.ts-B_VfqG0J.js.map
