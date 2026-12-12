import { s as esDirectivoOAdmin, a as alcancePreceptoria } from './authz-6uEsaCqQ.js';
import { e as exigirGestion, v as verificarVinculados } from './gestionEscolar-DpKnSez8.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-Bwbr8yw9.js';
import { o as obtenerLegajoAlumno } from './legajo-CXV_GtqY.js';
import { redirect, error } from '@sveltejs/kit';
import './db-CYp_uZir.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';
import './cursos-B4HrIwrX.js';
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';

//#region src/routes/preceptor/legajo/[alumnoId]/+page.server.ts
var load = async ({ locals, params, url }) => {
	if (!locals.usuario) throw redirect(303, "/auth");
	await exigirGestion(locals.usuario.usuarioId);
	const alumnoMoodleId = Number(params.alumnoId);
	if (!Number.isSafeInteger(alumnoMoodleId) || alumnoMoodleId <= 0) error(400, "ID inválido");
	const usuarioId = locals.usuario.usuarioId;
	const [verTodas, cursosPermitidos] = await Promise.all([esDirectivoOAdmin(usuarioId), alcancePreceptoria(usuarioId)]);
	const curso = url.searchParams.has("curso") ? Number(url.searchParams.get("curso")) : void 0;
	const [alumno] = await verificarVinculados(usuarioId, [alumnoMoodleId], curso);
	if (!curso && cursosPermitidos !== null) error(400, "Seleccioná un curso desde Preceptoría.");
	const cursosFicha = curso ? [curso] : cursosPermitidos;
	const [legajo, agrupamientos] = await Promise.all([obtenerLegajoAlumno(alumnoMoodleId, {
		usuarioId,
		verTodas,
		cursosPermitidos: cursosFicha
	}), obtenerHistorialAgrupamientosDeAlumno(alumnoMoodleId, cursosFicha).catch(() => [])]);
	return {
		legajo: {
			...legajo,
			alumnoNombre: alumno.alumnoNombre
		},
		agrupamientos,
		curso
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 68;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BxJIqC1f.js')).default;
const server_id = "src/routes/preceptor/legajo/[alumnoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/68.BQWQEs9x.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/CssATYzc.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=68-B2Evu2Zy.js.map
