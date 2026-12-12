import { p as puedeEvaluarCurso, h as esAdmin, r as rolesDe, j as puedeEvaluarConRoles } from './authz-DlvN1z8g.js';
import { l as listarCursos } from './cursos-BLTRB02r.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { d as divisiones, g as gestionaBancos, A as Aviso, h as alumnosDe, n as nuevaDistribucion, i as mismaMatricula, j as guardarDivision } from './agrupamientos-6n6G5gNY.js';
import { a as validarPeriodo, b as padronValido, c as promediar } from './seguimiento-v40Kli2y.js';
import { e as exigirStaff } from './acceso2-GWAQxhP2.js';
import { l as leerSumativas, c as columnasDe, d as descontarVinculadas } from './nucleos-LHpDueQb.js';
import { fail, redirect } from '@sveltejs/kit';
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
import 'node:crypto';
import 'zod';

//#region src/routes/agrupamientos/nueva/+page.server.ts
var load = async ({ locals, url }) => {
	const uid = await exigirStaff(locals.usuario);
	const [cursos, roles, lista] = await Promise.all([
		listarCursos().catch(() => null),
		rolesDe(uid),
		divisiones()
	]);
	const admin = roles.some((r) => r.rol === "admin");
	const visibles = await Promise.all(lista.map((d) => gestionaBancos(uid, d)));
	const todas = (cursos ?? []).map((c) => ({
		id: c.id,
		nombre: c.displayname || c.fullname
	}));
	const materias = todas.filter((c) => puedeEvaluarConRoles(roles, c.id));
	const curso = Number(url.searchParams.get("curso"));
	const hoy = hoyDeClase();
	const fecha = /* @__PURE__ */ new Date(hoy + "T12:00:00Z");
	fecha.setUTCDate(fecha.getUTCDate() + 29);
	const libres = todas.filter((c) => !lista.some((d) => d.materias.includes(c.id)));
	return {
		hoy,
		hasta: fecha.toISOString().slice(0, 10),
		admin,
		materias,
		caido: !cursos,
		scrum: url.searchParams.get("scrum") === "1",
		tipo: url.searchParams.get("tipo") === "trabajo" ? "trabajo" : "bancos",
		curso,
		disponibles: admin ? libres : [],
		divisiones: lista.filter((_, i) => visibles[i]).map((d) => ({
			id: d.id,
			nombre: d.nombre,
			actual: d.materias.includes(curso)
		}))
	};
};
async function desempeno(curso, uid, ids) {
	const s = await leerSumativas(curso, ids, { padronCompleto: true });
	if (s.sinLectura.length) throw new Aviso("Moodle no devolvió todas las filas. Reintentá antes de armar grupos por desempeño.");
	const columnas = await columnasDe(curso, uid, Number(hoyDeClase().slice(0, 4)), ids, s);
	const restantes = descontarVinculadas(s, columnas);
	const notas = promediar(ids.map((id) => [id, [...columnas.map((c) => c.filas[id]?.vigente), ...Object.values(restantes.porAlumno[id] ?? {})]]));
	if (Object.keys(notas).length < 2) throw new Aviso("Hacen falta al menos dos estudiantes con calificaciones. Podés elegir el sorteo.");
	return notas;
}
var actions = {
	division: async ({ locals, request }) => {
		if (!await esAdmin(await exigirStaff(locals.usuario))) return fail(403, { error: "Solo administración puede vincular las materias." });
		const fd = await request.formData();
		const nombre = String(fd.get("nombre") ?? "").trim();
		const base = Number(fd.get("base"));
		const materias = [...new Set([base, ...fd.getAll("materias").map(Number)])];
		const cursos = await listarCursos(true).catch(() => null);
		if (!cursos) return fail(503, { error: "No se pudo consultar Moodle." });
		if (!nombre || nombre.length > 100 || materias.some((id) => !cursos.some((c) => c.id === id))) return fail(400, { error: "Completá el nombre y las materias del curso." });
		const iguales = await mismaMatricula(materias).catch(() => null);
		if (!iguales) return fail(400, { error: iguales === null ? "No se pudo confirmar la matrícula." : "Revisá las materias. Deben tener los mismos estudiantes activos y ser al menos dos." });
		try {
			await guardarDivision(nombre, base, materias);
		} catch {
			return fail(409, { error: "No se pudo vincular. Revisá que el nombre y las materias estén libres." });
		}
		redirect(303, "/agrupamientos/nueva?tipo=bancos&curso=" + base);
	},
	crear: async ({ locals, request }) => {
		const uid = await exigirStaff(locals.usuario);
		const f = await request.formData();
		const titulo = String(f.get("titulo") ?? "").trim();
		const fecha = String(f.get("fecha")), hasta = String(f.get("hasta"));
		const tipo = f.get("tipo");
		const criterio = f.get("criterio");
		const tamano = Number(f.get("tamano"));
		if (!titulo || titulo.length > 150 || !validarPeriodo(fecha, hasta, hoyDeClase())) return fail(400, { error: "Completá el título y un período válido. La fecha de fin debe ser hoy o posterior." });
		if (tipo !== "bancos" && tipo !== "trabajo" || criterio !== "afinidad" && criterio !== "azar" && criterio !== "desempeno" || tipo === "bancos" && (criterio !== "afinidad" || tamano !== 2) || !Number.isInteger(tamano) || tamano < 2 || tamano > 10) return fail(400, { error: "Revisá el criterio y la cantidad de integrantes." });
		let cursoMoodleId = Number(f.get("materia")), divisionId = null, cursoNombre = "";
		if (tipo === "bancos") {
			const d = (await divisiones()).find((d) => d.id === Number(f.get("division")));
			if (!d || !await gestionaBancos(uid, d)) return fail(403, { error: "Sin permiso para gestionar los bancos de este curso." });
			cursoMoodleId = d.cursoBaseId;
			divisionId = d.id;
			cursoNombre = d.nombre;
		} else if (!await puedeEvaluarCurso(uid, cursoMoodleId)) return fail(403, { error: "Elegí una materia a tu cargo." });
		let id;
		try {
			const curso = (await listarCursos(true)).find((c) => c.id === cursoMoodleId);
			if (!curso) throw new Aviso("El curso dejó de estar disponible.");
			if (tipo === "trabajo") cursoNombre = (curso.displayname || curso.fullname).slice(0, 200);
			const alumnos = await alumnosDe(cursoMoodleId);
			if (!padronValido(alumnos) || alumnos.length < tamano) throw new Aviso("Revisá la cantidad de estudiantes activos y el tamaño de los grupos.");
			const notas = criterio === "desempeno" ? await desempeno(cursoMoodleId, uid, alumnos.map((a) => a.id)) : void 0;
			id = await nuevaDistribucion({
				titulo,
				fecha,
				hasta,
				tipo,
				criterio,
				tamano,
				cursoMoodleId,
				cursoNombre,
				divisionId,
				createdBy: uid
			}, alumnos, notas);
		} catch (e) {
			return e instanceof Aviso ? fail(400, { error: e.message }) : fail(503, { error: "No se pudo completar el armado. Revisá la conexión de Moodle y reintentá." });
		}
		const conScrum = tipo === "trabajo" && criterio !== "afinidad" && f.get("scrum") === "1";
		redirect(303, "/agrupamientos/" + id + (conScrum ? "/scrum" : ""));
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 16;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Bv1QViAu.js')).default;
const server_id = "src/routes/agrupamientos/nueva/+page.server.ts";
const imports = ["_app/immutable/nodes/16.D-bAUzao.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = ["_app/immutable/assets/16.CUDpGNQN.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=16-BlW12i2U.js.map
