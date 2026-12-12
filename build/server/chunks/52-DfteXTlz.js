import { b as private_env } from './shared-server-9-2j12mp.js';
import { n as esStaff, b as puedeGestionarFichaApoyo, p as puedeEvaluarCurso } from './authz-6uEsaCqQ.js';
import { a as aulaPilotoHabilitada } from './aulaPiloto-CQ00hQUx.js';
import { redirect, error } from '@sveltejs/kit';
import './db-CYp_uZir.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/laboratorio/apoyos/+page.server.ts
var load = async ({ locals, url }) => {
	if (!locals.usuario) redirect(303, `/auth?redirect=${encodeURIComponent(url.pathname)}`);
	if (!await esStaff(locals.usuario.usuarioId)) error(403, "El Laboratorio de apoyos es para el personal autorizado.");
	const curso = Number(private_env.MOODLE_AULA_CURSO_ID);
	if (!aulaPilotoHabilitada() || !Number.isSafeInteger(curso) || curso <= 0) return {
		fichas: false,
		libro: false
	};
	const usuario = locals.usuario.usuarioId;
	const [fichas, libro] = await Promise.all([puedeGestionarFichaApoyo(usuario, curso), private_env.MOODLE_AULA_LIBRO_TOKEN?.trim() ? puedeEvaluarCurso(usuario, curso) : false]);
	return {
		fichas,
		libro
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 52;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Ck4Trp2j.js')).default;
const server_id = "src/routes/laboratorio/apoyos/+page.server.ts";
const imports = ["_app/immutable/nodes/52.Dvsftnev.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/5NiwuepR.js","_app/immutable/chunks/Dx2RZsBp.js"];
const stylesheets = ["_app/immutable/assets/52.BUnVIvNF.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=52-DfteXTlz.js.map
