import { B as puedeVerFaltas, q as alcanceCursos, a as alcancePreceptoria, C as puedeGestionarFaltas, w as puedeGestionarPreceptoriaCurso } from './authz-CTy3XIoy.js';
import { v as verificarAlumnosDelCurso } from './cursos-Jheg8KQV.js';
import { p as paginaEscolar, h as parametroId, a as padronesDeGestion } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { l as listarFaltasConAlumnos, N as NuevaFaltaSchema, a as crearFalta } from './faltas-plyilXvG.js';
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
import './rest-qugARKMk.js';
import './fecha-DpvwGxIW.js';
import 'zod';

//#region src/routes/api/faltas/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeVerFaltas(locals.usuario.usuarioId)) return json({ error: "Sin permiso" }, { status: 403 });
	const [cursosPermitidos, cursosInternos] = await Promise.all([alcanceCursos(locals.usuario.usuarioId), alcancePreceptoria(locals.usuario.usuarioId)]);
	const rows = await listarFaltasConAlumnos({
		cursoMoodleId: parametroId(url, "curso"),
		alumnoMoodleId: parametroId(url, "alumno"),
		cursosPermitidos,
		cursosInternos,
		page: paginaEscolar(url)
	});
	const padrones = cursosPermitidos ? await padronesDeGestion(rows.map((r) => r.cursoMoodleId)) : null;
	return json(rows.flatMap(({ alumnos, ...falta }) => {
		if (padrones && (!alumnos.length || !alumnos.every((a) => padrones.get(falta.cursoMoodleId)?.has(a.alumnoMoodleId)))) return [];
		return [falta];
	}));
};
var POST = async ({ request, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeGestionarFaltas(locals.usuario.usuarioId)) return json({ error: "Sin permiso." }, { status: 403 });
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON inválido" }, { status: 400 });
	}
	const parsed = NuevaFaltaSchema.safeParse(body);
	if (!parsed.success) return json({
		error: "Datos inválidos",
		details: parsed.error.flatten()
	}, { status: 422 });
	const { cursoMoodleId, alumnos } = parsed.data;
	if (!await puedeGestionarPreceptoriaCurso(locals.usuario.usuarioId, cursoMoodleId)) return json({ error: "No tenés permisos de preceptoría para este curso." }, { status: 403 });
	let padron;
	try {
		padron = await verificarAlumnosDelCurso(cursoMoodleId, alumnos.map((a) => a.alumnoMoodleId));
	} catch {
		return json({ error: "No se pudo verificar la matrícula en Moodle." }, { status: 503 });
	}
	if (!padron) return json({ error: "Algún alumno no pertenece al curso." }, { status: 400 });
	const notas = new Map(alumnos.map((a) => [a.alumnoMoodleId, a.nota]));
	const id = await crearFalta(locals.usuario.usuarioId, {
		...parsed.data,
		estado: "registrada",
		cursoNombre: padron.cursoNombre,
		alumnos: padron.alumnos.map((a) => ({
			...a,
			nota: notas.get(a.alumnoMoodleId)
		}))
	});
	await registrarAccion({
		usuarioId: locals.usuario.usuarioId,
		accion: "crear_falta",
		tablaDestino: "faltas",
		idDestino: id,
		payload: {
			tipo: parsed.data.tipo,
			alumnos: parsed.data.alumnos.length
		},
		ip: ipDe(request)
	});
	return json({ id }, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-CVOpMxCN.js.map
