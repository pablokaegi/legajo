import { b as private_env } from './shared-server-9-2j12mp.js';
import { c as cursosVisiblesPara, p as puedeEvaluarCurso, b as puedeGestionarFichaApoyo, d as puedeVerEvidenciasDeGabinete } from './authz-4BoVVYTN.js';
import { m as moodle, l as listarCursos } from './cursos-Cl1U5tVE.js';
import { a as aulaPilotoHabilitada } from './aulaPiloto-g28C0bqk.js';
import { redirect } from '@sveltejs/kit';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './rest-qugARKMk.js';

//#region src/routes/+page.server.ts
var load = async ({ locals }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	const cursoAula = Number(private_env.MOODLE_AULA_CURSO_ID);
	const piloto = aulaPilotoHabilitada();
	const [moodleResult, cursosResult, aulaResult, fichasResult, gabineteResult] = await Promise.allSettled([
		moodle.getSiteInfo(),
		listarCursos(piloto).then((cursos) => cursosVisiblesPara(usuarioId, cursos)),
		piloto ? puedeEvaluarCurso(usuarioId, cursoAula) : false,
		piloto ? puedeGestionarFichaApoyo(usuarioId, cursoAula) : false,
		piloto ? puedeVerEvidenciasDeGabinete(usuarioId, cursoAula) : false
	]);
	const totalCursos = cursosResult.status === "fulfilled" ? cursosResult.value.length : null;
	return {
		moodleDisponible: moodleResult.status === "fulfilled" && totalCursos !== null,
		objetivosDisponibles: gabineteResult.status === "fulfilled" && gabineteResult.value,
		totalCursos,
		aulaOralDisponible: aulaResult.status === "fulfilled" && aulaResult.value,
		apoyosDisponibles: fichasResult.status === "fulfilled" && fichasResult.value
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 8;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Vf7uCUgF.js')).default;
const server_id = "src/routes/+page.server.ts";
const imports = ["_app/immutable/nodes/8.DwdA2-mn.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BA48ASiT.js"];
const stylesheets = ["_app/immutable/assets/8.Cm5Kp_MB.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=8-CSXGp13l.js.map
