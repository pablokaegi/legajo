import { d as db, e as clasesAula, o as observaciones } from './db-BSJL7aQ6.js';
import { f as fechaDeClaseValida, h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { a as accesoAula, n as numeroFormulario, l as leerFormulario, c as conflicto, b as asistenciaCurso } from './registroAula-BKMj43Ya.js';
import { e as esquemaPlan, v as validarPlan, c as campos } from './procedimental-CFfMUZKS.js';
import { fail, redirect, error } from '@sveltejs/kit';
import { eq, and, inArray, sql, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-CTy3XIoy.js';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import 'zod';

//#region src/routes/cursos/[id]/clase/+page.server.ts
function clave(usuarioId, cursoId, fecha, bloque) {
	return and(eq(clasesAula.usuarioId, usuarioId), eq(clasesAula.cursoMoodleId, cursoId), eq(clasesAula.fecha, fecha), eq(clasesAula.bloque, bloque));
}
async function presentes(cursoId, alumnos, fecha, bloque) {
	const { ausentes, tarde } = await asistenciaCurso(cursoId, fecha, fecha);
	return alumnos.map((a) => ({
		...a,
		ausente: ausentes.has(fecha + "/" + a.id),
		tarde: bloque === 1 && tarde.has(fecha + "/" + a.id)
	}));
}
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const { usuarioId, curso, alumnos: padron } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
	const hoy = hoyDeClase();
	const fecha = url.searchParams.get("fecha") ?? hoy;
	const bloque = Number(url.searchParams.get("bloque") ?? 1);
	if (!fechaDeClaseValida(fecha) || !Number.isInteger(bloque) || bloque < 1 || bloque > 8) error(400, "Elegí una fecha hasta hoy y un bloque del 1 al 8.");
	const [alumnos, [clase], recientes] = await Promise.all([
		presentes(curso.id, padron, fecha, bloque),
		db.select().from(clasesAula).where(clave(usuarioId, curso.id, fecha, bloque)).limit(1),
		db.select({
			fecha: clasesAula.fecha,
			bloque: clasesAula.bloque
		}).from(clasesAula).where(and(eq(clasesAula.usuarioId, usuarioId), eq(clasesAula.cursoMoodleId, curso.id))).orderBy(desc(clasesAula.fecha), desc(clasesAula.bloque)).limit(6)
	]);
	const grupo = new Set(url.searchParams.get("alumnos")?.split(",").map(Number));
	const inicial = alumnos.filter((a) => grupo.has(a.id) && !a.ausente).map((a) => a.id);
	let existente = null;
	if (clase) {
		const activos = new Set(clase.activos.split(","));
		const registros = await db.select().from(observaciones).where(and(eq(observaciones.claseId, clase.id), eq(observaciones.usuarioId, usuarioId), eq(observaciones.cursoMoodleId, curso.id), inArray(observaciones.alumnoMoodleId, alumnos.map((a) => a.id))));
		existente = {
			activos: campos.filter((c) => activos.has(c)),
			filas: registros.map((o) => ({
				id: o.alumnoMoodleId,
				incluir: true,
				conducta: o.actitud,
				tarea: o.tareaCompleta,
				participacion: o.participacion,
				trabajo: o.trabajoAulico,
				celular: o.celular,
				tarde: o.llegadaTarde
			}))
		};
	}
	return {
		curso,
		alumnos,
		hoy,
		fecha,
		bloque,
		inicial,
		existente,
		recientes,
		revision: clase?.revision ?? 0,
		guardado: !!clase && url.searchParams.get("guardado") === String(clase.revision)
	};
};
var desactualizada = () => fail(409, { mensaje: "La planilla cambió en otra ventana. Recargá para revisar la última versión." });
var actions = { default: async ({ locals, params, request }) => {
	const { usuarioId, curso, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
	const form = await request.formData();
	const fecha = String(form.get("fecha"));
	const bloque = numeroFormulario(form, "bloque");
	const revision = numeroFormulario(form, "revision");
	const datos = esquemaPlan.safeParse(leerFormulario(form, "plan"));
	if (form.get("confirmar") !== "si" || revision < 0 || !fechaDeClaseValida(fecha) || bloque < 1 || bloque > 8 || !datos.success) return fail(400, { mensaje: "Revisá la fecha, el bloque y los criterios antes de confirmar." });
	const { filas, activos } = datos.data;
	const mensaje = validarPlan(datos.data, await presentes(curso.id, alumnos, fecha, bloque));
	if (mensaje) return fail(409, { mensaje });
	const nombres = new Map(alumnos.map((a) => [a.id, a.nombre]));
	const valores = {
		usuarioId,
		cursoMoodleId: curso.id,
		fecha,
		bloque,
		activos: activos.join(","),
		revision: revision + 1
	};
	try {
		if (!await db.transaction(async (tx) => {
			const [anterior] = await tx.select().from(clasesAula).where(clave(usuarioId, curso.id, fecha, bloque)).for("update");
			if ((anterior?.revision ?? 0) !== revision) return false;
			const claseId = anterior?.id ?? (await tx.insert(clasesAula).values(valores))[0].insertId;
			if (anterior) {
				await tx.update(clasesAula).set({
					...valores,
					actualizado: /* @__PURE__ */ new Date()
				}).where(eq(clasesAula.id, claseId));
				const fuera = filas.filter((f) => !f.incluir).map((f) => f.id);
				if (fuera.length) await tx.delete(observaciones).where(and(eq(observaciones.claseId, claseId), eq(observaciones.usuarioId, usuarioId), eq(observaciones.cursoMoodleId, curso.id), inArray(observaciones.alumnoMoodleId, fuera)));
			}
			const rows = filas.filter((f) => f.incluir).map((f) => ({
				usuarioId,
				cursoMoodleId: curso.id,
				cursoNombre: curso.nombre,
				fecha,
				claseId,
				alumnoMoodleId: f.id,
				alumnoNombre: nombres.get(f.id),
				actitud: f.conducta,
				tareaCompleta: f.tarea,
				participacion: f.participacion,
				celular: f.celular,
				llegadaTarde: f.tarde,
				trabajoAulico: f.trabajo
			}));
			await tx.insert(observaciones).values(rows).onDuplicateKeyUpdate({ set: {
				actitud: sql`VALUES(actitud)`,
				tareaCompleta: sql`VALUES(tarea_completa)`,
				participacion: sql`VALUES(participacion)`,
				celular: sql`VALUES(celular)`,
				llegadaTarde: sql`VALUES(llegada_tarde)`,
				trabajoAulico: sql`VALUES(trabajo_aulico)`
			} });
			return true;
		})) return desactualizada();
	} catch (err) {
		if (conflicto(err)) return desactualizada();
		return fail(503, { mensaje: "No se pudo guardar la clase. Revisá la conexión y volvé a intentar." });
	}
	redirect(303, "/cursos/" + curso.id + "/clase?fecha=" + fecha + "&bloque=" + bloque + "&guardado=" + (revision + 1));
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 28;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-B_NlAM6s.js')).default;
const server_id = "src/routes/cursos/[id]/clase/+page.server.ts";
const imports = ["_app/immutable/nodes/28.aglX1Zbx.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/CZO3rGyw.js"];
const stylesheets = ["_app/immutable/assets/28.Cyb3yPsd.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=28-C8pKXDtI.js.map
