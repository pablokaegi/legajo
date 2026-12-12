import { y as esAdmin } from './authz-D4TK62D7.js';
import { b as listarAlumnosDeCurso } from './cursos-DB7h8uV_.js';
import { q as eliminarSesion, s as editarSesion, t as eliminarTodosLosVotos, u as generarVotosAleatorios, f as modoDe, v as eliminarVoto, w as quitarTokenVoto, x as generarTokenVoto, g as listarVotos, c as puedeGestionarSesion, y as contarSesionesDelCurso } from './agrupamientos-UrjA5Q5h.js';
import { a as exigirSesion } from './acceso2-CNtrZrmb.js';
import { p as parsePrediccion } from './sintonia-3BS8uGlU.js';
import { redirect, fail, error } from '@sveltejs/kit';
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
import './rest-qugARKMk.js';
import 'node:crypto';

//#region src/routes/agrupamientos/[id]/+page.server.ts
var load = async ({ locals, params }) => {
	const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, "ver");
	const roster = (await listarAlumnosDeCurso(sesion.cursoMoodleId).catch(() => [])).map((u) => ({
		id: u.id,
		nombre: u.fullname
	}));
	const votos = await listarVotos(sesion.id);
	const puedeGestionar = await puedeGestionarSesion(usuarioId, sesion);
	const puedeSimular = await esAdmin(usuarioId);
	return {
		sesion: {
			...sesion,
			votoToken: puedeGestionar ? sesion.votoToken : null
		},
		roster,
		votos,
		puedeGestionar,
		puedeSimular,
		modo: modoDe(sesion),
		prediccion: parsePrediccion(sesion.prediccionJson),
		sesionesDelCurso: await contarSesionesDelCurso(sesion.cursoMoodleId)
	};
};
var actions = {
	editarSesion: async ({ request, locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const fd = await request.formData();
		const titulo = fd.get("titulo")?.trim();
		const fecha = fd.get("fecha")?.trim();
		const notas = fd.get("notas")?.trim() || null;
		const nom = modoDe(sesion) === "nominacion";
		const cantRaw = parseInt(fd.get("cantidadEvaluar") ?? "", 10);
		const cantidadEvaluar = isNaN(cantRaw) ? sesion.cantidadEvaluar : Math.max(1, Math.min(nom ? 5 : 10, cantRaw));
		const permiteBloqueo = fd.get("permiteBloqueo") === "1";
		if (!titulo || !fecha) return fail(400, { error: "Completá el título y la fecha." });
		await editarSesion(sesion.id, {
			titulo,
			fecha,
			notas,
			cantidadEvaluar,
			permiteBloqueo
		});
		return { ok: true };
	},
	cambiarEstado: async ({ request, locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const estado = (await request.formData()).get("estado")?.toString() === "cerrada" ? "cerrada" : "abierta";
		await editarSesion(sesion.id, { estado });
		return { ok: true };
	},
	generarToken: async ({ locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		await generarTokenVoto(sesion.id);
		return { ok: true };
	},
	quitarToken: async ({ locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		await quitarTokenVoto(sesion.id);
		return { ok: true };
	},
	eliminarVoto: async ({ request, locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const fd = await request.formData();
		const votoId = parseInt(fd.get("votoId")?.toString() ?? "0", 10);
		if (votoId) await eliminarVoto(sesion.id, votoId);
		return { ok: true };
	},
	generarAleatorio: async ({ locals, params }) => {
		const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, "gestionar");
		if (!await esAdmin(usuarioId)) error(403, "Solo un administrador puede generar votos de prueba.");
		const roster = (await listarAlumnosDeCurso(sesion.cursoMoodleId).catch(() => [])).map((u) => ({
			id: u.id,
			nombre: u.fullname
		}));
		return {
			ok: true,
			generados: await generarVotosAleatorios(sesion.id, roster, sesion.cantidadEvaluar, modoDe(sesion))
		};
	},
	vaciarVotos: async ({ locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		await eliminarTodosLosVotos(sesion.id);
		return { ok: true };
	},
	guardarPrediccion: async ({ request, locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const fd = await request.formData();
		const roster = (await listarAlumnosDeCurso(sesion.cursoMoodleId).catch(() => [])).map((u) => u.id);
		const enCurso = new Set(roster);
		const ids = (k) => [...new Set(fd.getAll(k).map((v) => Number(v)))].filter((n) => enCurso.has(n)).slice(0, 6);
		const menosElegidos = ids("menos");
		const masElegidos = ids("mas");
		if (menosElegidos.length === 0 && masElegidos.length === 0) return fail(400, { error: "Marcá al menos un alumno en la predicción." });
		await editarSesion(sesion.id, { prediccionJson: JSON.stringify({
			menosElegidos,
			masElegidos,
			fecha: (/* @__PURE__ */ new Date()).toISOString()
		}) });
		return { ok: true };
	},
	borrarPrediccion: async ({ locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		await editarSesion(sesion.id, { prediccionJson: null });
		return { ok: true };
	},
	eliminarSesion: async ({ locals, params }) => {
		const { sesion } = await exigirSesion(locals.usuario, params.id, "gestionar");
		await eliminarSesion(sesion.id);
		throw redirect(303, "/agrupamientos");
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 17;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-KWBHTyck.js')).default;
const server_id = "src/routes/agrupamientos/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/17.BsMqzZOp.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BkOlMLDO.js","_app/immutable/chunks/D6lnu0tG.js","_app/immutable/chunks/0zclcPXv.js","_app/immutable/chunks/Dcl6kRTK.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=17-C4UKu980.js.map
