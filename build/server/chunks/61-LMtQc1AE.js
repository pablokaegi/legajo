import { g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { b as listarAlumnosDeCurso } from './cursos-DB7h8uV_.js';
import { a as listarFaltasConAlumnos } from './faltas-CbOx_1M6.js';
import { e as exigirGestion } from './gestionEscolar-paq5I8tl.js';
import { redirect } from '@sveltejs/kit';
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
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import 'zod';

//#region src/routes/preceptor/faltas/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = parseInt(url.searchParams.get("page") ?? "1", 10);
	const curso = url.searchParams.get("curso") ?? void 0;
	const alumno = url.searchParams.get("alumno") ?? void 0;
	const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
	const faltas = await listarFaltasConAlumnos({
		page,
		cursosPermitidos,
		cursoQ: curso ? curso.trim() : void 0,
		alumnoQ: alumno ? alumno.trim() : void 0
	});
	const ids = [...new Set(faltas.map((f) => f.cursoMoodleId))].filter((id) => Number.isSafeInteger(id) && id > 0 && (cursosPermitidos === null || cursosPermitidos.includes(id)));
	const nombres = /* @__PURE__ */ new Map();
	for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(async (id) => {
		const alumnos = await listarAlumnosDeCurso(id).catch(() => []);
		nombres.set(id, new Map(alumnos.map((a) => [a.id, a.fullname.trim()])));
	}));
	return {
		lista: faltas.map((f) => ({
			...f,
			alumnos: f.alumnos.map((a) => {
				const actual = nombres.get(f.cursoMoodleId)?.get(a.alumnoMoodleId);
				return {
					alumnoNombre: actual || a.alumnoNombre,
					historico: !actual
				};
			})
		})),
		page,
		cursoQ: curso ?? "",
		alumnoQ: alumno ?? ""
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 61;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C3vrJ8Bk.js')).default;
const server_id = "src/routes/preceptor/faltas/+page.server.ts";
const imports = ["_app/immutable/nodes/61.opPbJzTy.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=61-LMtQc1AE.js.map
