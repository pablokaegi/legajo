import { z as puedeVerAmonestaciones, q as alcanceCursos, t as puedeGestionarAmonestaciones, a as alcancePreceptoria } from './authz-4BoVVYTN.js';
import { v as verificarAlumnosDelCurso } from './cursos-Cl1U5tVE.js';
import { h as parametroId, p as paginaEscolar, r as registrosEnMatricula, v as verificarVinculados } from './gestionEscolar-Dw1PUwQK.js';
import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { l as listarAmonestaciones, N as NuevaAmonestacionSchema, c as crearAmonestacion } from './amonestaciones-BB-KsABL.js';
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
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import 'zod';

//#region src/routes/api/amonestaciones/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeVerAmonestaciones(locals.usuario.usuarioId)) return json({ error: "Sin permiso" }, { status: 403 });
	const alumno = parametroId(url, "alumno");
	const gravedad = url.searchParams.get("gravedad") ?? void 0;
	const page = paginaEscolar(url);
	const cursosPermitidos = await alcanceCursos(locals.usuario.usuarioId);
	return json(await registrosEnMatricula(await listarAmonestaciones({
		alumnoMoodleId: alumno,
		cursoMoodleId: parametroId(url, "curso"),
		gravedad,
		cursosPermitidos,
		page
	}), cursosPermitidos));
};
var POST = async ({ request, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeGestionarAmonestaciones(locals.usuario.usuarioId)) return json({ error: "Solo preceptores y directivos pueden registrar amonestaciones" }, { status: 403 });
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON inválido" }, { status: 400 });
	}
	const parsed = NuevaAmonestacionSchema.safeParse(body);
	if (!parsed.success) return json({
		error: "Datos inválidos",
		details: parsed.error.flatten()
	}, { status: 422 });
	const { cursoMoodleId, alumnoMoodleId } = parsed.data;
	const cursos = await alcancePreceptoria(locals.usuario.usuarioId);
	if (cursos && (!cursoMoodleId || !cursos.includes(cursoMoodleId))) return json({ error: "Elegí un curso asignado a tu rol de preceptoría." }, { status: 403 });
	if (cursoMoodleId) {
		let padron;
		try {
			padron = await verificarAlumnosDelCurso(cursoMoodleId, [alumnoMoodleId]);
		} catch {
			return json({ error: "No se pudo verificar la matrícula en Moodle." }, { status: 503 });
		}
		if (!padron) return json({ error: "El alumno no pertenece al curso." }, { status: 400 });
		parsed.data.cursoNombre = padron.cursoNombre;
		parsed.data.alumnoNombre = padron.alumnos[0].alumnoNombre;
	} else {
		const [alumno] = await verificarVinculados(locals.usuario.usuarioId, [alumnoMoodleId]);
		parsed.data.alumnoNombre = alumno.alumnoNombre;
		parsed.data.cursoNombre = void 0;
	}
	const id = await crearAmonestacion(locals.usuario.usuarioId, parsed.data);
	await registrarAccion({
		usuarioId: locals.usuario.usuarioId,
		accion: "crear_amonestacion",
		tablaDestino: "amonestaciones",
		idDestino: id,
		payload: {
			gravedad: parsed.data.gravedad,
			alumno: parsed.data.alumnoMoodleId
		},
		ip: ipDe(request)
	});
	return json({ id }, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-DjvHQNDI.js.map
