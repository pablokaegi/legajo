import { w as puedeGestionarPreceptoriaCurso, a as alcancePreceptoria } from './authz-CTy3XIoy.js';
import { e as exigirGestion, i as idEscolar, v as verificarVinculados, p as paginaEscolar, a as padronesDeGestion } from './gestionEscolar-DQCdIyIy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { o as obtenerFaltaConAlumnos, c as confirmarFalta, l as listarFaltasConAlumnos } from './faltas-plyilXvG.js';
import { redirect, fail } from '@sveltejs/kit';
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
import 'zod';

//#region src/routes/preceptor/faltas/+page.server.ts
var load = async ({ locals, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const page = paginaEscolar(url);
	const cursoQ = url.searchParams.get("curso")?.trim().slice(0, 200) ?? "";
	const alumnoQ = url.searchParams.get("alumno")?.trim().slice(0, 200) ?? "";
	const cursosPermitidos = await alcancePreceptoria(locals.usuario.usuarioId);
	const faltas = await listarFaltasConAlumnos({
		page,
		cursosPermitidos,
		cursosInternos: cursosPermitidos,
		cursoQ,
		alumnoQ
	});
	const nombres = await padronesDeGestion(faltas.map((f) => f.cursoMoodleId));
	return {
		lista: faltas.flatMap((f) => {
			const alumnos = f.alumnos.map((a) => {
				const actual = nombres.get(f.cursoMoodleId)?.get(a.alumnoMoodleId);
				return {
					alumnoNombre: actual || a.alumnoNombre,
					historico: !actual
				};
			});
			const vigente = alumnos.length > 0 && alumnos.every((a) => !a.historico);
			if (cursosPermitidos && !vigente) return [];
			return [{
				...f,
				alumnos,
				vigente
			}];
		}),
		page,
		cursoQ,
		alumnoQ,
		hayMas: faltas.length === 20
	};
};
var actions = { confirmar: async ({ request, locals }) => {
	if (!locals.usuario) redirect(303, "/auth");
	const usuarioId = locals.usuario.usuarioId;
	await exigirGestion(usuarioId);
	const form = await request.formData();
	const id = idEscolar(String(form.get("id") ?? ""));
	if (!id) return fail(400, { error: "Registro inválido." });
	const falta = await obtenerFaltaConAlumnos(id);
	if (!falta?.alumnos.length || !await puedeGestionarPreceptoriaCurso(usuarioId, falta.cursoMoodleId)) return fail(404, { error: "Registro no disponible." });
	await verificarVinculados(usuarioId, falta.alumnos.map((a) => a.alumnoMoodleId), falta.cursoMoodleId);
	if (!await confirmarFalta(id, falta.cursoMoodleId)) return fail(409, { error: "La falta ya no está pendiente de confirmación." });
	await registrarAccion({
		usuarioId,
		accion: "confirmar_falta",
		tablaDestino: "faltas",
		idDestino: id,
		ip: ipDe(request)
	});
	return { ok: "Falta confirmada. Se conservó la visibilidad elegida al registrarla." };
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 64;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DFpxANMY.js')).default;
const server_id = "src/routes/preceptor/faltas/+page.server.ts";
const imports = ["_app/immutable/nodes/64.BUIRftCV.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=64-Cl7IRD1O.js.map
