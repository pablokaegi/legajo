import { D as puedeGestionarReincorporaciones } from './authz-CTy3XIoy.js';
import { p as paginaEscolar, h as parametroId } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { l as listarReincorporaciones, N as NuevaReincorporacionSchema, s as solicitarReincorporaciones } from './reincorporaciones-B9ILf4a5.js';
import { json } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import './faltas-plyilXvG.js';
import 'zod';

//#region src/routes/api/reincorporaciones/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeGestionarReincorporaciones(locals.usuario.usuarioId)) return json({ error: "Sin permiso." }, { status: 403 });
	const { lista } = await listarReincorporaciones(locals.usuario.usuarioId, {
		alumnoMoodleId: parametroId(url, "alumno"),
		cursoMoodleId: parametroId(url, "curso"),
		page: paginaEscolar(url)
	});
	return json(lista);
};
var POST = async ({ request, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	const usuarioId = locals.usuario.usuarioId;
	if (!await puedeGestionarReincorporaciones(usuarioId)) return json({ error: "Sin permiso." }, { status: 403 });
	const parsed = NuevaReincorporacionSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return json({
		error: "Datos inválidos",
		details: parsed.error.flatten()
	}, { status: 422 });
	const { alumnoMoodleId, ...datos } = parsed.data;
	const { id } = await solicitarReincorporaciones(usuarioId, {
		...datos,
		alumnos: [{ alumnoMoodleId }]
	});
	await registrarAccion({
		usuarioId,
		accion: "solicitar_reincorporacion",
		tablaDestino: "reincorporaciones",
		idDestino: id,
		ip: ipDe(request)
	});
	return json({
		id,
		estado: "pendiente"
	}, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-Cb0lKbej.js.map
