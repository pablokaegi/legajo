import { p as private_env } from './shared-server-asDUS7ug.js';
import { q as cursosVisiblesPara, s as puedeEvaluarCurso, t as puedeGestionarFichaApoyo, d as puedeVerEvidenciasDeGabinete } from './authz-D4TK62D7.js';
import { m as moodle, a as listarCursos } from './cursos-DB7h8uV_.js';
import { a as aulaPilotoHabilitada } from './aulaPiloto-BQDz4z2c.js';
import { redirect } from '@sveltejs/kit';
import './db-Bk76sgpo.js';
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
const component = async () => component_cache ??= (await import('./_page.svelte-CZkc6iWZ.js')).default;
const server_id = "src/routes/+page.server.ts";
const imports = ["_app/immutable/nodes/8.q-Cs8-v5.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BBaqyQws.js"];
const stylesheets = ["_app/immutable/assets/8.Cm5Kp_MB.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=8-B0fP0ZRQ.js.map
