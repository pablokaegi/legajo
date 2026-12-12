import { b as private_env } from './shared-server-9-2j12mp.js';
import { m as esStaff, b as puedeGestionarFichaApoyo, p as puedeEvaluarCurso } from './authz-DlvN1z8g.js';
import { a as aulaPilotoHabilitada } from './aulaPiloto-BEjZcD_V.js';
import { redirect, error } from '@sveltejs/kit';
import './db-EpmJEgiT.js';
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

const index = 54;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Ck4Trp2j.js')).default;
const server_id = "src/routes/laboratorio/apoyos/+page.server.ts";
const imports = ["_app/immutable/nodes/54.DaysY0O6.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/CZY1esOr.js","_app/immutable/chunks/BZAwvXos.js"];
const stylesheets = ["_app/immutable/assets/54.BUnVIvNF.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=54-_z5owaQr.js.map
