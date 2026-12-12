import { a as esDirectivoOAdmin, g as alcancePreceptoria } from './authz-D4TK62D7.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-UrjA5Q5h.js';
import { o as obtenerLegajoAlumno } from './legajo-CSFJ-7rU.js';
import { e as exigirGestion, v as verificarVinculados } from './gestionEscolar-paq5I8tl.js';
import { redirect, error } from '@sveltejs/kit';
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
import 'node:crypto';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';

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
	const [legajo, agrupamientos] = await Promise.all([obtenerLegajoAlumno(alumnoMoodleId, {
		usuarioId,
		verTodas,
		cursosPermitidos
	}), obtenerHistorialAgrupamientosDeAlumno(alumnoMoodleId, cursosPermitidos).catch(() => [])]);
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

const index = 63;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DoBQeNzN.js')).default;
const server_id = "src/routes/preceptor/legajo/[alumnoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/63.DKlVHCP7.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=63-Dp4aMv0L.js.map
