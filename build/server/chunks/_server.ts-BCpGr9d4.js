import { w as puedeVerActas, k as esDirectivoOAdmin, a as alcancePreceptoria, x as puedeCrearActa } from './authz-4BoVVYTN.js';
import { p as paginaEscolar } from './gestionEscolar-Dw1PUwQK.js';
import { l as listarActasConAlumnos, N as NuevaActaSchema, c as crearActa } from './actas-DJ0UqPoQ.js';
import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { json } from '@sveltejs/kit';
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

//#region src/routes/api/actas/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeVerActas(locals.usuario.usuarioId)) return json({ error: "Sin permiso" }, { status: 403 });
	const estado = url.searchParams.get("estado") ?? void 0;
	const page = paginaEscolar(url);
	const verTodas = await esDirectivoOAdmin(locals.usuario.usuarioId);
	const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
	const { lista } = await listarActasConAlumnos({
		estado,
		page,
		usuarioId: locals.usuario.usuarioId,
		verTodas,
		cursosPermitidos
	});
	return json(lista.map(({ alumnos, ...acta }) => acta));
};
var POST = async ({ request, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeCrearActa(locals.usuario.usuarioId)) return json({ error: "Solo preceptores y directivos pueden crear actas" }, { status: 403 });
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON inválido" }, { status: 400 });
	}
	const parsed = NuevaActaSchema.safeParse(body);
	if (!parsed.success) return json({
		error: "Datos inválidos",
		details: parsed.error.flatten()
	}, { status: 422 });
	const id = await crearActa(locals.usuario.usuarioId, parsed.data);
	await registrarAccion({
		usuarioId: locals.usuario.usuarioId,
		accion: "crear_acta",
		tablaDestino: "actas",
		idDestino: id,
		ip: ipDe(request)
	});
	return json({ id }, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-BCpGr9d4.js.map
