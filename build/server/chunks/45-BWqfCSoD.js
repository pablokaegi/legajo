import { e as exigirGestion } from './gestionEscolar-Dw1PUwQK.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { i as identificador, d as datosSalida, c as crearSalida, a as cursosDeSalidas } from './salidas2-C8amNj7r.js';
import { redirect, fail } from '@sveltejs/kit';
import './authz-4BoVVYTN.js';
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
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import 'zod';
import 'node:crypto';

//#region src/routes/institucional/salidas/nueva/+page.server.ts
var load = async ({ locals, setHeaders }) => {
	if (!locals.usuario) redirect(303, "/auth");
	setHeaders({ "cache-control": "private, no-store" });
	return {
		cursos: await cursosDeSalidas(locals.usuario.usuarioId),
		hoy: hoyCordoba()
	};
};
var actions = { default: async ({ request, locals }) => {
	if (!locals.usuario) redirect(303, "/auth");
	const usuario = locals.usuario.usuarioId;
	await exigirGestion(usuario);
	const fd = await request.formData();
	const curso = identificador(fd.get("cursoMoodleId"));
	const campos = datosSalida.safeParse(Object.fromEntries(fd));
	if (!campos.success || !curso) return fail(400, { error: "Revisá los campos, el curso y la fecha de la salida." });
	redirect(303, "/institucional/salidas/" + await crearSalida(usuario, curso, campos.data));
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 45;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C-ReMED7.js')).default;
const server_id = "src/routes/institucional/salidas/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/45.DxjpEDK5.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BLayFNN2.js","_app/immutable/chunks/BsXRFVcz.js","_app/immutable/chunks/Cd-4fwRB.js","_app/immutable/chunks/BlIoKQbO.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=45-BWqfCSoD.js.map
