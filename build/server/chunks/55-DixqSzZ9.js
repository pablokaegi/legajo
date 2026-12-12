import { d as db, t as faltas, j as faltasAlumnos } from './db-Bk76sgpo.js';
import { g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { l as listarCursosPreceptoria, b as listarAlumnosDeCurso } from './cursos-DB7h8uV_.js';
import { e as exigirGestion } from './gestionEscolar-paq5I8tl.js';
import { redirect, error } from '@sveltejs/kit';
import { sql, eq, and, gte, lte, inArray } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';

//#region src/routes/preceptor/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	await exigirGestion(usuarioId);
	const alcance = await alcancePreceptoria(usuarioId);
	const disponibles = await listarCursosPreceptoria().catch(() => null);
	const cursos = (disponibles ?? []).filter((c) => !alcance || alcance.includes(c.id)).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	}));
	const curso = url.searchParams.has("curso") ? cursos.find((c) => c.id === Number(url.searchParams.get("curso"))) : cursos[0];
	if (disponibles && url.searchParams.has("curso") && !curso) error(403, "Curso no disponible para preceptoría.");
	const hoy = hoyCordoba();
	const mes = url.searchParams.get("mes") ?? hoy.slice(0, 7);
	if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(mes) || mes > hoy.slice(0, 7)) error(400, "Mes inválido.");
	const inicio = mes + "-01";
	const ultimoDia = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).toISOString().slice(0, 10);
	const fin = ultimoDia < hoy ? ultimoDia : hoy;
	const padron = curso ? await listarAlumnosDeCurso(curso.id).catch(() => null) : [];
	const filas = curso && padron?.length ? await db.select({
		id: faltasAlumnos.alumnoMoodleId,
		tipo: faltas.tipo,
		dias: sql`count(distinct ${faltas.fecha})`.mapWith(Number)
	}).from(faltas).innerJoin(faltasAlumnos, eq(faltas.id, faltasAlumnos.faltaId)).where(and(eq(faltas.cursoMoodleId, curso.id), gte(faltas.fecha, inicio), lte(faltas.fecha, fin), inArray(faltasAlumnos.alumnoMoodleId, padron.map((a) => a.id)))).groupBy(faltasAlumnos.alumnoMoodleId, faltas.tipo) : [];
	const dias = new Map(filas.map((f) => [f.id + "-" + f.tipo, f.dias]));
	return {
		cursos,
		curso,
		alumnos: (padron ?? []).map((a) => ({
			id: a.id,
			nombre: a.fullname,
			ausencias: dias.get(a.id + "-ausente") ?? 0,
			retrasos: dias.get(a.id + "-retraso") ?? 0,
			salidas: dias.get(a.id + "-salida_anticipada") ?? 0
		})),
		mes,
		hoy,
		sinLectura: !disponibles || !padron
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 55;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CJfzAY3t.js')).default;
const server_id = "src/routes/preceptor/+page.server.ts";
const imports = ["_app/immutable/nodes/55.B55zO7T3.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BBaqyQws.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=55-DixqSzZ9.js.map
