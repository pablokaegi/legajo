import { h as esAdmin } from './authz-6uEsaCqQ.js';
import { r as registrarAccion, i as ipDe } from './audit-D2J90KzN.js';
import { e as exigirGabinete, m as matriculasGabinete } from './acceso-4Y4LcNeH.js';
import { c as categoriasValidas } from './categorias-pYssDZGU.js';
import { E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-Bwbr8yw9.js';
import { c as companerosDeBanco } from './aula-CT5yrgch.js';
import { l as listarCasos, c as crearCaso } from './gabinete-QXAZnwTX.js';
import { o as obtenerLegajoAlumno } from './legajo-CXV_GtqY.js';
import { fail, redirect, error } from '@sveltejs/kit';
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
import './perfilAlumnos-Ctjsk3rF.js';

//#region src/routes/gabinete/alumno/[alumnoId]/+page.server.ts
function idDe(param) {
	const id = Number(param);
	if (!Number.isSafeInteger(id) || id <= 0) error(400, "Alumno inválido");
	return id;
}
var load = async ({ locals, params }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const alumnoId = idDe(params.alumnoId);
	const verTodas = await esAdmin(usuarioId);
	const { cursos, nombre, ambito } = await matriculasGabinete(usuarioId, alumnoId);
	const cursosPermitidos = ambito?.map((c) => c.id) ?? null;
	const [legajo, agrupamientos, casos, banco] = await Promise.all([
		obtenerLegajoAlumno(alumnoId, {
			usuarioId,
			verTodas,
			cursosPermitidos
		}),
		obtenerHistorialAgrupamientosDeAlumno(alumnoId, cursosPermitidos, true).catch(() => []),
		listarCasos({ alumnoMoodleId: alumnoId }, ambito),
		companerosDeBanco(alumnoId, cursos).catch(() => null)
	]);
	return {
		alumnoId,
		legajo: {
			...legajo,
			alumnoNombre: nombre,
			actas: ambito === null ? legajo.actas : []
		},
		agrupamientos: agrupamientos.slice(0, 6),
		casos: casos.map((c) => ({
			...c.caso,
			responsable: c.responsable
		})),
		banco: banco && (cursosPermitidos === null || cursosPermitidos.includes(banco.cursoMoodleId)) ? banco : null,
		estados: ESTADOS_CASO
	};
};
var actions = { abrirCaso: async ({ request, locals, params }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const alumnoId = idDe(params.alumnoId);
	const fd = await request.formData();
	const motivo = String(fd.get("motivo") ?? "").trim().slice(0, 5e3);
	const nivel = Number(fd.get("nivel"));
	const categorias = categoriasValidas(fd.getAll("categoria"));
	if (categorias.length === 0) return fail(400, { error: "Elegí al menos una categoría." });
	if (!motivo) return fail(400, { error: "Escribí el motivo." });
	const { cursos, nombre, ambito } = await matriculasGabinete(usuarioId, alumnoId);
	const abiertos = await listarCasos({
		alumnoMoodleId: alumnoId,
		estado: "abiertos"
	}, ambito);
	if (abiertos.length) throw redirect(303, `/gabinete/casos/${abiertos[0].caso.id}`);
	const legajo = await obtenerLegajoAlumno(alumnoId, {
		usuarioId,
		verTodas: false,
		cursosPermitidos: cursos.map((c) => c.id)
	});
	const curso = cursos.find((c) => c.id === legajo.observaciones[0]?.cursoMoodleId) ?? (cursos.length === 1 ? cursos[0] : null);
	if (!curso) return fail(400, { error: "Abrí el caso desde la alerta del curso correspondiente." });
	const casoId = await crearCaso({
		alumnoMoodleId: alumnoId,
		alumnoNombre: nombre,
		cursoMoodleId: curso.id,
		cursoNombre: curso.nombre,
		motivo,
		categorias,
		nivel: [
			1,
			2,
			3
		].includes(nivel) ? nivel : 2,
		origen: "gabinete",
		estado: "evaluacion",
		derivadoPor: usuarioId
	});
	await registrarAccion({
		usuarioId,
		accion: "gabinete.caso.abrir",
		tablaDestino: "gabinete_casos",
		idDestino: casoId,
		ip: ipDe(request)
	});
	throw redirect(303, `/gabinete/casos/${casoId}`);
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 34;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CWCGNC9b.js')).default;
const server_id = "src/routes/gabinete/alumno/[alumnoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/34.DpHdtjLK.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/CMwJObkf.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/1NBfLsAT.js","_app/immutable/chunks/D7iroMF_.js","_app/immutable/chunks/CssATYzc.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=34-D7I2eUjr.js.map
