import { b as private_env } from './shared-server-9-2j12mp.js';
import { d as db, b as agrupamientoGrupos } from './db-CYp_uZir.js';
import { h as esAdmin, d as puedeVerEvidenciasDeGabinete } from './authz-6uEsaCqQ.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-B4HrIwrX.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { k as finalizar, A as Aviso, o as divisionDe, g as gestionaBancos, i as mismaMatricula, p as cerrar, q as cambiarPases, r as puedeGestionarSesion, b as listarVotos, s as distribuir } from './agrupamientos-Bwbr8yw9.js';
import { d as votacionAbierta, g as gruposActuales, p as padronActivo } from './seguimiento-v40Kli2y.js';
import { a as exigirSesion } from './acceso2-BXstviya.js';
import { fail, redirect, error } from '@sveltejs/kit';
import { and, eq, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import 'node:crypto';
import 'zod';

//#region src/routes/agrupamientos/[id]/+page.server.ts
async function participantes(s) {
	const [cursos, alumnos] = await Promise.all([listarCursos(), listarAlumnosDeCurso(s.cursoMoodleId)]).catch(() => error(503, "No se pudo confirmar la matrícula en Moodle. Volvé a intentar."));
	if (!cursos.some((c) => c.id === s.cursoMoodleId)) error(404, "Curso no disponible.");
	const activos = padronActivo(s, alumnos);
	return {
		activos,
		altas: alumnos.length - activos.length
	};
}
var load = async ({ locals, params, depends }) => {
	depends("app:agrupamiento");
	const { sesion: s, usuarioId: uid } = await exigirSesion(locals.usuario, params.id, "ver");
	const [{ activos, altas }, gestion, reservado, admin, votos, guardados] = await Promise.all([
		participantes(s),
		puedeGestionarSesion(uid, s),
		puedeVerEvidenciasDeGabinete(uid, s.cursoMoodleId),
		esAdmin(uid),
		listarVotos(s.id),
		db.select({
			id: agrupamientoGrupos.id,
			nombre: agrupamientoGrupos.nombre,
			datos: agrupamientoGrupos.gruposJson
		}).from(agrupamientoGrupos).where(and(eq(agrupamientoGrupos.sesionId, s.id), s.grupoId ? eq(agrupamientoGrupos.id, s.grupoId) : void 0)).orderBy(desc(agrupamientoGrupos.id))
	]);
	const hoy = hoyDeClase();
	const emitidos = activos.filter((a) => votos.some((v) => v.votanteMoodleId === a.id)).length;
	const previa = s.tipo === "legado" && s.estado === "cerrada" && !!emitidos && !s.grupoId;
	const resultado = guardados.map((f) => ({
		id: f.id,
		nombre: f.nombre,
		grupos: gruposActuales(f.datos, activos)
	}));
	if (previa) resultado.unshift({
		id: 0,
		nombre: "Propuesta con la votación guardada",
		grupos: distribuir(activos, votos, {
			tipo: "bancos",
			criterio: "afinidad",
			tamano: 2
		})
	});
	const d = s.tipo === "legado" ? await divisionDe(s.cursoMoodleId) : null;
	return {
		sesion: {
			id: s.id,
			titulo: s.titulo,
			tipo: s.tipo,
			cursoNombre: s.cursoNombre,
			cursoId: s.cursoMoodleId,
			fecha: s.fecha,
			hasta: s.hasta,
			estado: s.estado,
			criterio: s.criterio,
			tamano: s.tamano,
			grupoId: s.grupoId,
			finalizado: s.finalizado
		},
		hoy,
		gestion,
		reservado,
		admin,
		simular: admin && private_env.LEGAJO_DEMO_ALOJADA === "1" && s.tipo !== "legado",
		habilitada: votacionAbierta(s),
		conEnlaces: gestion && !!s.votoToken,
		emitidos,
		total: activos.length,
		resultado,
		altas,
		division: d?.nombre ?? null
	};
};
var actions = {
	pases: async ({ locals, params, request }) => {
		const { sesion: s } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const habilitar = (await request.formData()).get("habilitar") === "si";
		if (!votacionAbierta(s) || !await cambiarPases(s.id, habilitar)) return fail(409, { error: "La votación ya terminó." });
		if (habilitar) redirect(303, "/agrupamientos/" + s.id + "/votar?enlaces=1#enlaces");
		return { ok: "Se desactivaron los enlaces anteriores." };
	},
	cerrar: async ({ locals, params, request }) => {
		const { sesion: s, usuarioId: uid } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const f = await request.formData();
		const simular = f.get("simular") === "si";
		if (simular && (private_env.LEGAJO_DEMO_ALOJADA !== "1" || !await esAdmin(uid) || s.tipo === "legado" || !votacionAbierta(s))) return fail(403, { error: "Esta acción es solo para la demo." });
		const { activos } = await participantes(s);
		const d = s.tipo === "legado" ? await divisionDe(s.cursoMoodleId) : null;
		if (s.tipo === "legado" && (!d || !await gestionaBancos(uid, d) || !await mismaMatricula([d.cursoBaseId, s.cursoMoodleId]).catch(() => false))) return fail(403, { error: "Verificá la matrícula de la división y tus permisos." });
		try {
			await cerrar(s.id, activos, {
				simular,
				parcial: f.get("parcial") === "si",
				division: d ?? void 0,
				hasta: String(f.get("hasta") ?? "")
			});
		} catch (e) {
			if (e instanceof Aviso) return fail(400, { error: e.message });
			throw e;
		}
		redirect(303, "/agrupamientos/" + s.id);
	},
	finalizar: async ({ locals, params, request }) => {
		const { sesion: s } = await exigirSesion(locals.usuario, params.id, "gestionar");
		const f = await request.formData();
		if (f.get("confirmar") !== "si") return fail(400, { error: "Confirmá antes de continuar." });
		try {
			await finalizar(s.id, f.get("conResultado") === "si");
		} catch (e) {
			if (e instanceof Aviso) return fail(409, { error: e.message });
			throw e;
		}
		redirect(303, "/agrupamientos/" + s.id);
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 17;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-uq7IJiKi.js')).default;
const server_id = "src/routes/agrupamientos/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/17.BtyolZSO.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/TtiosjUx.js"];
const stylesheets = ["_app/immutable/assets/17.CMEOQ1HQ.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=17-DQtCd1Z5.js.map
