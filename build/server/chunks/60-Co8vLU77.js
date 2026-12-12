import { d as db, c as scrumEquipos, b as agrupamientoSesiones } from './db-EpmJEgiT.js';
import { k as puedeVerCurso, v as veTodasLasSesionesDeCurso } from './authz-DlvN1z8g.js';
import { a as listarAlumnosDeCurso, l as listarCursos } from './cursos-BLTRB02r.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { N as agrupacionesDelCurso, s as distribuir } from './agrupamientos-6n6G5gNY.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { b as planoVigente, p as parseBancos, r as restriccionesDeTrabajo } from './aula-H9fVULt3.js';
import { error } from '@sveltejs/kit';
import { eq, and, inArray, lte, gte } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';

//#region src/lib/server/agrupamientos/pizarra.ts
function rolDe(id, roles) {
	const nombres = [];
	if (id === roles.lider) nombres.push("Líder de equipo");
	if (id === roles.referente) nombres.push("Referente de entrega");
	return nombres.join(" · ") || "Integrante";
}
function paraPizarra(autorizadas, matricula, vigentes) {
	const nombres = new Map(matricula.map((a) => [a.id, a.nombre]));
	const porEquipo = new Map(vigentes.map((r) => [r.grupoId + "/" + r.equipo, r]));
	return autorizadas.map((a) => {
		const grupos = a.grupos.flatMap((grupo, i) => {
			const numero = i + 1;
			const roles = porEquipo.get(a.id + "/" + numero);
			const miembros = grupo.flatMap((m) => {
				const nombre = nombres.get(m.id);
				return nombre ? [{
					id: m.id,
					nombre,
					rol: roles ? rolDe(m.id, roles) : m.rol
				}] : [];
			});
			return miembros.length ? [{
				numero,
				nombre: roles?.nombre ?? null,
				miembros
			}] : [];
		});
		return {
			id: a.id,
			nombre: a.nombre,
			sesion: a.sesion,
			grupos
		};
	}).filter((a) => a.grupos.length > 0);
}
//#endregion
//#region src/routes/pizarra/[cursoId]/+page.server.ts
var load = async ({ locals, params, url, setHeaders, depends }) => {
	setHeaders({ "cache-control": "private, no-store" });
	depends("app:pizarra");
	const usuarioId = await exigirStaff(locals.usuario);
	const cursoId = Number(params.cursoId);
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido.");
	if (!await puedeVerCurso(usuarioId, cursoId)) error(403, "No tenés acceso a este curso.");
	const [rosterMoodle, cursos, verTodas] = await Promise.all([
		listarAlumnosDeCurso(cursoId).catch(() => error(503, "No se pudo verificar la matrícula de Moodle.")),
		listarCursos(true).catch(() => error(503, "No se pudo consultar el catálogo de Moodle.")),
		veTodasLasSesionesDeCurso(usuarioId, cursoId)
	]);
	const curso = cursos.find((c) => c.id === cursoId);
	if (!curso) error(404, "Curso no disponible.");
	const roster = rosterMoodle.map((u) => ({
		id: u.id,
		nombre: u.fullname
	})).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
	const [plano, agrupaciones] = await Promise.all([planoVigente(cursoId), agrupacionesDelCurso(cursoId, {
		usuarioId,
		verTodas
	})]);
	const bancos = plano ? parseBancos(plano.bancosJson, roster) : [];
	const n = Number(url.searchParams.get("azar"));
	let azar = null;
	if (Number.isInteger(n) && n >= 2 && n <= 10 && roster.length > 1) {
		const votos = await restriccionesDeTrabajo(cursoId, usuarioId, verTodas);
		const semilla = Number(url.searchParams.get("semilla") ?? NaN);
		azar = distribuir(roster, votos, {
			tipo: "trabajo",
			criterio: "azar",
			tamano: n,
			semilla: Number.isSafeInteger(semilla) ? semilla : void 0
		});
	}
	const hoy = hoyDeClase();
	const roles = agrupaciones.length ? await db.select({
		grupoId: scrumEquipos.grupoId,
		equipo: scrumEquipos.equipo,
		nombre: scrumEquipos.nombre,
		lider: scrumEquipos.lider,
		referente: scrumEquipos.referente
	}).from(scrumEquipos).innerJoin(agrupamientoSesiones, eq(agrupamientoSesiones.grupoId, scrumEquipos.grupoId)).where(and(inArray(scrumEquipos.grupoId, agrupaciones.map((a) => a.id)), eq(agrupamientoSesiones.cursoMoodleId, cursoId), eq(agrupamientoSesiones.tipo, "trabajo"), eq(agrupamientoSesiones.estado, "cerrada"), eq(agrupamientoSesiones.finalizado, false), lte(agrupamientoSesiones.fecha, hoy), gte(agrupamientoSesiones.hasta, hoy), lte(scrumEquipos.desde, hoy), gte(scrumEquipos.hasta, hoy))) : [];
	return {
		cursoId,
		cursoNombre: curso.displayname || curso.fullname,
		roster,
		plano: plano && plano.hasta && bancos.length ? {
			nombre: "Plano del aula",
			columnas: plano.columnas,
			bancos,
			hasta: plano.hasta
		} : null,
		agrupaciones: paraPizarra(agrupaciones, roster, roles),
		azar,
		azarTamano: azar ? n : null
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 60;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-J4FT2Fyd.js')).default;
const server_id = "src/routes/pizarra/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/60.CNg6IaId.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/vLEZtc83.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DMtW41YZ.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=60-Co8vLU77.js.map
