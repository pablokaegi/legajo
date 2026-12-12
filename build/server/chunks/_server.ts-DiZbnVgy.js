import { h as puedeVerActas, a as esDirectivoOAdmin, i as puedeCrearActa } from './authz-D4TK62D7.js';
import { l as listarActas, N as NuevaActaSchema, c as crearActa } from './actas-DIdZ7yqh.js';
import { r as registrarAccion, i as ipDe } from './audit-DmmeLu-W.js';
import { json } from '@sveltejs/kit';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import 'zod';

//#region src/routes/api/actas/+server.ts
var GET = async ({ url, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeVerActas(locals.usuario.usuarioId)) return json({ error: "Sin permiso" }, { status: 403 });
	const estado = url.searchParams.get("estado") ?? void 0;
	const page = url.searchParams.get("page") ? Number(url.searchParams.get("page")) : 1;
	const verTodas = await esDirectivoOAdmin(locals.usuario.usuarioId);
	return json(await listarActas({
		estado,
		page,
		usuarioId: locals.usuario.usuarioId,
		verTodas
	}));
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
		payload: { titulo: parsed.data.titulo },
		ip: ipDe(request)
	});
	return json({ id }, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-DiZbnVgy.js.map
