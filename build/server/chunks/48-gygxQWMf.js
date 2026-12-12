import { p as private_env } from './shared-server-asDUS7ug.js';
import { e as esStaff, t as puedeGestionarFichaApoyo, s as puedeEvaluarCurso } from './authz-D4TK62D7.js';
import { a as aulaPilotoHabilitada } from './aulaPiloto-BQDz4z2c.js';
import { redirect, error } from '@sveltejs/kit';
import './db-Bk76sgpo.js';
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

const index = 48;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CaQMN1RA.js')).default;
const server_id = "src/routes/laboratorio/apoyos/+page.server.ts";
const imports = ["_app/immutable/nodes/48.DzK_tIf4.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/Cv0jNiOV.js"];
const stylesheets = ["_app/immutable/assets/48.BUnVIvNF.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=48-gygxQWMf.js.map
