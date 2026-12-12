import { j as esAdmin } from './authz-CTy3XIoy.js';
import { r as registrarAccion, i as ipDe } from './audit-Ddj8t2Z5.js';
import { e as exigirGabinete, m as matriculasGabinete } from './acceso-BvdpLrDe.js';
import { c as categoriasValidas } from './categorias-pYssDZGU.js';
import { E as ESTADOS_CASO } from './guia-D318rbxm.js';
import { M as obtenerHistorialAgrupamientosDeAlumno } from './agrupamientos-DisYRdYD.js';
import { c as companerosDeBanco } from './aula-C0zg-cRb.js';
import { l as listarCasos, c as crearCaso } from './gabinete-BDckIxEU.js';
import { o as obtenerLegajoAlumno } from './legajo-C1x-mfNh.js';
import { fail, redirect, error } from '@sveltejs/kit';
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
import 'node:crypto';
import './perfilAlumnos-BHvwrq3N.js';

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
		obtenerHistorialAgrupamientosDeAlumno(alumnoId, cursosPermitidos).catch(() => []),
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

const index = 33;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CvZfHjde.js')).default;
const server_id = "src/routes/gabinete/alumno/[alumnoId]/+page.server.ts";
const imports = ["_app/immutable/nodes/33.DQ7PsQ4W.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/CKOFw_8U.js","_app/immutable/chunks/COTq2tnp.js","_app/immutable/chunks/Bi5UXAfn.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=33-Dxafxy0Y.js.map
