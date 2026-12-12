import { k as puedeVerCurso, l as puedeGestionarPreceptoriaCurso, p as puedeEvaluarCurso } from './authz-DlvN1z8g.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { J as obtenerSesion, K as puedeVerSesion } from './agrupamientos-6n6G5gNY.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { a as aulaDe, p as parseBancos, v as votacionDeBancos } from './aula-H9fVULt3.js';
import { error } from '@sveltejs/kit';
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
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';

//#region src/routes/aula/[cursoId]/+page.server.ts
var load = async ({ locals, params, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const uid = await exigirStaff(locals.usuario);
	const cursoId = Number(params.cursoId);
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido.");
	if (!await puedeVerCurso(uid, cursoId)) error(403, "No tenés acceso a este curso.");
	const [{ division, plano }, cursos, alumnos, preceptoria, docente] = await Promise.all([
		aulaDe(cursoId),
		listarCursos(true).catch(() => error(503, "No se pudo consultar el catálogo de Moodle.")),
		listarAlumnosDeCurso(cursoId).catch(() => error(503, "No se pudo verificar la matrícula de Moodle.")),
		puedeGestionarPreceptoriaCurso(uid, cursoId),
		puedeEvaluarCurso(uid, cursoId)
	]);
	const curso = cursos.find((c) => c.id === cursoId);
	if (!curso) error(404, "El curso no está disponible.");
	const padron = alumnos.map((a) => ({
		id: a.id,
		nombre: a.fullname
	}));
	const bancos = plano ? parseBancos(plano.bancosJson, padron) : [];
	const ubicados = new Set(bancos.flat().map((a) => a?.id));
	const sesion = plano ? await obtenerSesion(plano.sesionId) : division ? await votacionDeBancos(division) : null;
	const ver = sesion && sesion.hasta && !sesion.finalizado && await puedeVerSesion(uid, sesion) ? {
		id: sesion.id,
		hasta: sesion.hasta
	} : null;
	return {
		cursoId,
		cursoNombre: curso.displayname || curso.fullname,
		division: division?.nombre ?? null,
		crear: docente || preceptoria,
		sesion: ver,
		total: padron.length,
		sinUbicar: bancos.length ? padron.filter((a) => !ubicados.has(a.id)) : [],
		actual: plano && plano.hasta ? {
			fecha: plano.fecha,
			hasta: plano.hasta,
			columnas: plano.columnas,
			bancos
		} : null
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 25;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Cz22T_wS.js')).default;
const server_id = "src/routes/aula/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/25.CTsJrAzm.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DMtW41YZ.js"];
const stylesheets = ["_app/immutable/assets/25.B8PODq_Q.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=25-CuphVIG8.js.map
