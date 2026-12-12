import { g as registroSalida } from './salidas2-D9mxuXOL.js';
import { redirect } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-CTy3XIoy.js';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DQCdIyIy.js';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';

//#region src/routes/institucional/salidas/[id]/archivo/+page.server.ts
var load = async ({ locals, params, setHeaders }) => {
	if (!locals.usuario) redirect(303, "/auth");
	setHeaders({ "cache-control": "private, no-store" });
	const { salida, autorizaciones, fueraDePadron } = await registroSalida(locals.usuario.usuarioId, params.id);
	const { id, titulo, cursoNombre, responsableNombre, destino, fecha } = salida;
	return {
		salida: {
			id,
			titulo,
			cursoNombre,
			responsableNombre,
			destino,
			fecha
		},
		recibidas: autorizaciones.filter((a) => a.recibido),
		pendientes: autorizaciones.filter((a) => !a.recibido),
		fueraDePadron
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 50;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-lP3V7ju1.js')).default;
const server_id = "src/routes/institucional/salidas/[id]/archivo/+page.server.ts";
const imports = ["_app/immutable/nodes/50.Bs5C-zE3.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=50-C5GppfAc.js.map
