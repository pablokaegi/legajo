import { k as puedeVerCurso, v as veTodasLasSesionesDeCurso } from './authz-6uEsaCqQ.js';
import { a as listarAlumnosDeCurso, l as listarCursos } from './cursos-B4HrIwrX.js';
import { N as agrupacionesDelCurso, s as distribuir } from './agrupamientos-Bwbr8yw9.js';
import { e as exigirStaff } from './acceso2-BXstviya.js';
import { b as planoVigente, p as parseBancos, r as restriccionesDeTrabajo } from './aula-CT5yrgch.js';
import { error } from '@sveltejs/kit';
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
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';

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
	const actuales = new Map(roster.map((a) => [a.id, a]));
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
		agrupaciones: agrupaciones.map((a) => ({
			id: a.id,
			nombre: a.nombre,
			modo: "trabajo",
			sesion: a.sesion,
			grupos: a.grupos.map((grupo) => grupo.flatMap((m) => {
				const alumno = actuales.get(m.id);
				return alumno ? [{
					...alumno,
					rol: m.rol
				}] : [];
			})).filter((grupo) => grupo.length > 0)
		})).filter((a) => a.grupos.length > 0),
		azar,
		azarTamano: azar ? n : null
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 58;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-I9X4u--m.js')).default;
const server_id = "src/routes/pizarra/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/58.CsOyqyFl.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/DiNRlzvo.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/DAAW-K9d.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=58-D0tLxe2t.js.map
