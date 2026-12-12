import { k as puedeVerCurso, c as cursosVisiblesPara } from './authz-DlvN1z8g.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { r as registrarAccion, i as ipDe } from './audit-vQug7N1J.js';
import { c as categoriasValidas, C as CATEGORIA_POR_ID, e as esUrgente } from './categorias-pYssDZGU.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { r as registrarDerivacion } from './gabinete-B1FODspv.js';
import { fail } from '@sveltejs/kit';
import './db-EpmJEgiT.js';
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
import './agrupamientos-6n6G5gNY.js';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';
import './acceso-D4ehm9xQ.js';
import './guia-D318rbxm.js';
import './perfilAlumnos-BJVmIaii.js';

//#region src/routes/derivar/+page.server.ts
var load = async ({ locals, url }) => {
	const cursos = (await cursosVisiblesPara(await exigirStaff(locals.usuario), await listarCursos().catch(() => []))).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	}));
	const cursoId = Number(url.searchParams.get("curso"));
	const alumnos = cursos.some((c) => c.id === cursoId) ? (await listarAlumnosDeCurso(cursoId).catch(() => [])).map((u) => ({
		id: u.id,
		nombre: u.fullname
	})) : [];
	const alumnoId = Number(url.searchParams.get("alumno"));
	return {
		cursos,
		cursoId: alumnos.length ? cursoId : null,
		alumnos,
		alumnoId: alumnos.some((a) => a.id === alumnoId) ? alumnoId : null
	};
};
var actions = { default: async ({ request, locals }) => {
	const usuarioId = await exigirStaff(locals.usuario);
	const fd = await request.formData();
	const cursoId = Number(fd.get("cursoId"));
	const alumnoId = Number(fd.get("alumnoId"));
	const queObservo = String(fd.get("queObservo") ?? "").trim().slice(0, 3e3);
	const desdeCuando = String(fd.get("desdeCuando") ?? "").trim().slice(0, 300);
	const queSeHizo = String(fd.get("queSeHizo") ?? "").trim().slice(0, 2e3);
	const fortalezas = String(fd.get("fortalezas") ?? "").trim().slice(0, 2e3) || null;
	const categorias = categoriasValidas(fd.getAll("categoria"));
	if (categorias.length === 0) return fail(400, { error: "Elegí al menos un motivo de la lista." });
	if (!await puedeVerCurso(usuarioId, cursoId)) return fail(403, { error: "No tenés permiso para derivar alumnos de este curso." });
	const curso = (await listarCursos().catch(() => [])).find((c) => c.id === cursoId);
	const alumno = (curso ? await listarAlumnosDeCurso(cursoId).catch(() => []) : []).find((a) => a.id === alumnoId);
	if (!curso || !alumno) return fail(400, { error: "Elegí el curso y el alumno." });
	const motivo = [
		`Motivos: ${categorias.map((id) => CATEGORIA_POR_ID.get(id).nombre).join(", ")}.`,
		queObservo ? `Qué se observó: ${queObservo}` : "",
		desdeCuando ? `Desde cuándo: ${desdeCuando}` : "",
		queSeHizo ? `Qué se intentó en el aula: ${queSeHizo}` : ""
	].filter(Boolean).join("\n");
	const { casoId } = await registrarDerivacion({
		alumnoMoodleId: alumno.id,
		alumnoNombre: alumno.fullname,
		cursoMoodleId: cursoId,
		cursoNombre: curso.displayname || curso.fullname,
		motivo,
		categorias,
		fortalezas,
		derivadoPor: usuarioId
	});
	await registrarAccion({
		usuarioId,
		accion: "gabinete.derivar",
		tablaDestino: "gabinete_casos",
		idDestino: casoId,
		ip: ipDe(request)
	});
	return {
		ok: `Derivación de ${alumno.fullname} enviada al gabinete. Gracias: el equipo se va a contactar con vos.`,
		urgente: esUrgente(categorias)
	};
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 34;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Clgu1x1k.js')).default;
const server_id = "src/routes/derivar/+page.server.ts";
const imports = ["_app/immutable/nodes/34.DrPkPkwY.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/BrafDvXC.js","_app/immutable/chunks/C0PxfyBa.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=34-C5WQJQw5.js.map
