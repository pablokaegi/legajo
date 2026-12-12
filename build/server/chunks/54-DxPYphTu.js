import { h as puedeVerCurso, v as veTodasLasSesionesDeCurso } from './authz-4BoVVYTN.js';
import { a as listarAlumnosDeCurso, l as listarCursos } from './cursos-Cl1U5tVE.js';
import { N as agrupacionesDelCurso, a as listarSesionesDelCurso, b as listarVotos, m as modoDe, w as agruparAlAzar, d as construirGrafo } from './agrupamientos-C6OlHkFo.js';
import { e as exigirStaff } from './acceso2-brIg6yuv.js';
import { p as planoVigente, a as parseBancos } from './aula-DP1XfzQK.js';
import { error } from '@sveltejs/kit';
import './db-BXRCDKqj.js';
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
import 'node:crypto';

//#region src/routes/pizarra/[cursoId]/+page.server.ts
var load = async ({ locals, params, url }) => {
	const usuarioId = await exigirStaff(locals.usuario);
	const cursoId = Number(params.cursoId);
	if (!Number.isInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido");
	if (!await puedeVerCurso(usuarioId, cursoId)) error(403, "No tenés acceso a este curso.");
	const [rosterMoodle, cursos, verTodas] = await Promise.all([
		listarAlumnosDeCurso(cursoId).catch(() => []),
		listarCursos().catch(() => []),
		veTodasLasSesionesDeCurso(usuarioId, cursoId)
	]);
	const roster = rosterMoodle.map((u) => ({
		id: u.id,
		nombre: u.fullname
	})).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
	const curso = cursos.find((c) => c.id === cursoId);
	const [plano, agrupaciones] = await Promise.all([planoVigente(cursoId), agrupacionesDelCurso(cursoId, {
		usuarioId,
		verTodas
	})]);
	const n = Number(url.searchParams.get("azar"));
	let azar = null;
	if ([
		2,
		3,
		4,
		5,
		6
	].includes(n) && roster.length > 1) {
		const sesiones = (await listarSesionesDelCurso(cursoId)).filter((s) => verTodas || s.createdBy === usuarioId).reverse();
		const ids = new Set(roster.map((a) => a.id));
		let votos = [];
		let modo = "nominacion";
		for (const s of sesiones) {
			votos = (await listarVotos(s.id)).filter((v) => ids.has(v.votanteMoodleId));
			if (votos.length) {
				modo = modoDe(s);
				break;
			}
		}
		const semilla = Number(url.searchParams.get("semilla")) || Date.now() % 1e9;
		azar = agruparAlAzar(construirGrafo(votos, roster, modo), n, semilla);
	}
	const actuales = new Map(roster.map((a) => [a.id, a]));
	return {
		cursoId,
		cursoNombre: curso ? curso.displayname || curso.fullname : `Curso ${cursoId}`,
		roster,
		plano: plano ? {
			nombre: plano.nombre,
			columnas: plano.columnas,
			bancos: parseBancos(plano.bancosJson, roster)
		} : null,
		agrupaciones: agrupaciones.map((a) => ({
			...a,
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

const index = 54;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-qLsj7Szy.js')).default;
const server_id = "src/routes/pizarra/[cursoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/54.BRawUX_9.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/B4udbR11.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=54-DxPYphTu.js.map
