import { d as db, b as agrupamientoSesiones, c as scrumEquipos } from './db-EpmJEgiT.js';
import { r as rolesDe, j as puedeEvaluarConRoles } from './authz-DlvN1z8g.js';
import { l as listarCursos } from './cursos-BLTRB02r.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { error } from '@sveltejs/kit';
import { sql, and, eq, isNotNull, inArray, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import './agrupamientos-6n6G5gNY.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';

//#region src/routes/agrupamientos/scrum/+page.server.ts
var load = async ({ locals, url }) => {
	const uid = await exigirStaff(locals.usuario);
	const roles = await rolesDe(uid);
	if (!roles.some((r) => r.rol === "admin" || r.rol === "docente")) error(403, "El tablero es para el docente a cargo.");
	const materias = (await listarCursos().catch(() => error(503, "No se pudieron verificar las materias en Moodle."))).filter((c) => puedeEvaluarConRoles(roles, c.id)).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	}));
	const curso = Number(url.searchParams.get("curso"));
	if (url.searchParams.get("curso") && !materias.some((m) => m.id === curso)) error(403, "Elegí una materia a tu cargo.");
	const ids = curso ? [curso] : materias.map((m) => m.id);
	const hoy = hoyDeClase();
	const trabajos = ids.length ? await db.select({
		id: agrupamientoSesiones.id,
		titulo: agrupamientoSesiones.titulo,
		curso: agrupamientoSesiones.cursoMoodleId,
		fecha: sql`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`,
		hasta: agrupamientoSesiones.hasta,
		grupoId: agrupamientoSesiones.grupoId,
		finalizado: agrupamientoSesiones.finalizado
	}).from(agrupamientoSesiones).where(and(eq(agrupamientoSesiones.tipo, "trabajo"), eq(agrupamientoSesiones.estado, "cerrada"), isNotNull(agrupamientoSesiones.grupoId), inArray(agrupamientoSesiones.cursoMoodleId, ids), roles.some((r) => r.rol === "admin") ? void 0 : eq(agrupamientoSesiones.createdBy, uid))).orderBy(desc(agrupamientoSesiones.fecha), desc(agrupamientoSesiones.id)) : [];
	const grupos = trabajos.flatMap((t) => t.grupoId ? [t.grupoId] : []);
	const enCurso = grupos.length ? await db.select({
		id: scrumEquipos.grupoId,
		n: sql`count(*)`
	}).from(scrumEquipos).where(inArray(scrumEquipos.grupoId, grupos)).groupBy(scrumEquipos.grupoId) : [];
	const cantidad = new Map(enCurso.map((r) => [r.id, Number(r.n)]));
	return {
		curso,
		materias,
		trabajos: trabajos.map((t) => ({
			id: t.id,
			titulo: t.titulo,
			materia: materias.find((m) => m.id === t.curso)?.nombre,
			inicio: t.fecha,
			fin: t.hasta,
			comenzaron: cantidad.get(t.grupoId) ?? 0,
			estado: t.finalizado || !t.hasta || t.hasta < hoy ? "Finalizado" : hoy < t.fecha ? "Programado" : "Vigente"
		})).sort((a, b) => Number(b.estado === "Vigente") - Number(a.estado === "Vigente"))
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 17;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-B8NuKoZa.js')).default;
const server_id = "src/routes/agrupamientos/scrum/+page.server.ts";
const imports = ["_app/immutable/nodes/17.pHaPIqx6.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DpIitvJQ.js"];
const stylesheets = ["_app/immutable/assets/PestanasGrupos.Xw-g3Hq7.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=17-g_ut6A6v.js.map
