import { r as registrarAccion } from './audit-DmmeLu-W.js';
import { e as exigirGabinete, a as ambitoCasos, c as cursoGabinete } from './acceso-B4bzULoW.js';
import { p as parseCategorias } from './categorias-BK8Z_nGh.js';
import { T as TIPOS_INTERVENCION, E as ESTADOS_CASO } from './guia-EGVtkUDu.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-UrjA5Q5h.js';
import { o as obtenerCaso, e as listarEquipoGabinete, f as alertaDelCurso } from './gabinete-C_AdALoK.js';
import { error } from '@sveltejs/kit';
import './db-Bk76sgpo.js';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-D4TK62D7.js';
import 'drizzle-orm';
import './cursos-DB7h8uV_.js';
import './rest-qugARKMk.js';
import 'node:crypto';
import './perfilAlumnos-UJ845w-l.js';
import './alerta-BpwCzyy7.js';

//#region src/routes/gabinete/casos/[id]/informe/+page.server.ts
var load = async ({ locals, params, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const id = Number(params.id);
	if (!Number.isSafeInteger(id) || id <= 0) error(400, "Caso inválido");
	const ambito = await ambitoCasos(usuarioId);
	const caso = await obtenerCaso(id, ambito);
	if (!caso) error(404, "Caso no encontrado");
	const para = url.searchParams.get("para") === "familia" ? "familia" : "direccion";
	const c = caso.caso;
	const responsable = (await listarEquipoGabinete(c.cursoMoodleId)).find((p) => p.id === c.responsableId)?.nombre ?? null;
	let indicadores = null;
	let vinculos = [];
	if (para === "direccion" && c.cursoMoodleId) {
		if ((ambito === null ? await cursoGabinete(usuarioId, c.cursoMoodleId).catch(() => null) : ambito.find((x) => x.id === c.cursoMoodleId))?.alumnos.some((a) => a.id === c.alumnoMoodleId)) {
			indicadores = (await alertaDelCurso(c.cursoMoodleId, [{
				id: c.alumnoMoodleId,
				nombre: c.alumnoNombre
			}], { conNotas: true }).catch(() => null))?.filas[0] ?? null;
			vinculos = (await obtenerHistorialAgrupamientosDeAlumno(c.alumnoMoodleId, [c.cursoMoodleId]).catch(() => [])).slice(0, 4);
		}
	}
	const intervenciones = (para === "familia" ? caso.intervenciones.filter((r) => r.i.visibleFamilia) : caso.intervenciones).map((r) => ({
		...r.i,
		autor: r.autor
	}));
	await registrarAccion({
		usuarioId,
		accion: "gabinete.informe.caso",
		tablaDestino: "gabinete_casos",
		idDestino: id,
		payload: { para }
	});
	return {
		para,
		caso: {
			id: c.id,
			alumnoNombre: c.alumnoNombre,
			cursoNombre: c.cursoNombre,
			estado: c.estado,
			nivel: c.nivel,
			motivo: para === "direccion" ? c.motivo : null,
			fortalezas: c.fortalezas,
			proximaRevision: c.proximaRevision,
			createdAt: c.createdAt,
			derivadoPor: para === "direccion" ? caso.derivadoPorNombre : null
		},
		categorias: parseCategorias(c.categoriasJson),
		responsable,
		indicadores,
		vinculos,
		intervenciones,
		compartidasTotal: caso.intervenciones.filter((r) => r.i.visibleFamilia).length,
		estados: ESTADOS_CASO,
		tipos: TIPOS_INTERVENCION,
		emisor: locals.usuario.nombre
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 34;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-lvzErBXO.js')).default;
const server_id = "src/routes/gabinete/casos/[id]/informe/+page.server.ts";
const imports = ["_app/immutable/nodes/34.B1XQMINq.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/DrsbyUyH.js","_app/immutable/chunks/Cc8mork7.js","_app/immutable/chunks/nUTV59lg.js","_app/immutable/chunks/C9BT4TmL.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=34-tcyyKmqR.js.map
