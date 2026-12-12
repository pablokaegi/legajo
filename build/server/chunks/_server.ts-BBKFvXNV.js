import { s as puedeCrearObservacion, h as puedeVerCurso, p as puedeEvaluarCurso } from './authz-BzGP6BN0.js';
import { v as verificarAlumnosDelCurso } from './cursos-DeIH_P4j.js';
import { o as obtenerHistorialFiltrado, a as ObservacionSchema, t as tieneIndicadores, b as crearObservacion } from './observaciones-Dh2myNTs.js';
import { json } from '@sveltejs/kit';
import './db-DA1orqoS.js';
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
import './fecha2-C5R1YQ7I.js';
import 'zod';

//#region src/routes/api/observaciones/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	const alumno = url.searchParams.get("alumno")?.trim() || void 0;
	const curso = url.searchParams.get("curso")?.trim() || void 0;
	return json(await obtenerHistorialFiltrado({
		usuarioId: locals.usuario.usuarioId,
		alumno,
		curso
	}));
};
var POST = async ({ request, locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!await puedeCrearObservacion(locals.usuario.usuarioId)) return json({ error: "Sin permiso para registrar observaciones." }, { status: 403 });
	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: "JSON invalido" }, { status: 400 });
	}
	if (body && typeof body === "object" && "claseId" in body) return json({ error: "Esta ruta solo admite observaciones puntuales." }, { status: 422 });
	const parsed = ObservacionSchema.safeParse(body);
	if (!parsed.success) return json({
		error: "Datos invalidos",
		details: parsed.error.flatten()
	}, { status: 422 });
	const { cursoMoodleId, alumnoMoodleId } = parsed.data;
	if (!await puedeVerCurso(locals.usuario.usuarioId, cursoMoodleId)) return json({ error: "No tenés permiso para registrar observaciones en este curso." }, { status: 403 });
	const evalua = tieneIndicadores(parsed.data);
	if (evalua && !await puedeEvaluarCurso(locals.usuario.usuarioId, cursoMoodleId)) return json({ error: "Sin permiso para evaluar en esta materia." }, { status: 403 });
	if (!evalua && !parsed.data.observacionTexto) return json({ error: "Falta una nota interna o algún indicador." }, { status: 422 });
	let padron;
	try {
		padron = await verificarAlumnosDelCurso(cursoMoodleId, [alumnoMoodleId]);
	} catch {
		return json({ error: "No se pudo verificar la matrícula en Moodle." }, { status: 503 });
	}
	if (!padron) return json({ error: "El alumno no pertenece al curso." }, { status: 400 });
	return json({ id: await crearObservacion(locals.usuario.usuarioId, {
		...parsed.data,
		cursoNombre: padron.cursoNombre,
		alumnoNombre: padron.alumnos[0].alumnoNombre
	}) }, { status: 201 });
};

export { GET, POST };
//# sourceMappingURL=_server.ts-BBKFvXNV.js.map
