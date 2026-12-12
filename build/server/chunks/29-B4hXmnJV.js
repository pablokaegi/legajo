import { b as private_env } from './shared-server-9-2j12mp.js';
import { d as db, y as nucleosAula, z as notasNucleo } from './db-BSJL7aQ6.js';
import { p as puedeEvaluarCurso } from './authz-CTy3XIoy.js';
import { h as hoyDeClase, f as fechaDeClaseValida } from './fecha2-C5R1YQ7I.js';
import { s as servicioMoodleDePrueba } from './aula-rest-B_u_HfbH.js';
import { a as accesoAula, l as leerFormulario, c as conflicto } from './registroAula-BKMj43Ya.js';
import { e as esquemaNucleo, m as mismoPadron, l as leerSumativas, g as guardarNucleo, E as ErrorPlanilla, a as autores, c as columnasDe, d as descontarVinculadas } from './nucleos2-CZWU0lsU.js';
import { fail, redirect, error } from '@sveltejs/kit';
import { and, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import './cursos-Jheg8KQV.js';
import 'node:crypto';

//#region src/lib/server/services/envioNucleo.ts
var respuesta = z.object({
	itemid: z.number().int().positive(),
	idnumber: z.string(),
	filas: z.array(z.object({
		userid: z.number().int().positive(),
		estado: z.enum([
			"creada",
			"actualizada",
			"igual",
			"conflicto",
			"bloqueada"
		])
	}))
});
function sincronizacionDisponible(cursoId) {
	if (private_env.LEGAJO_DEMO_PROVEEDOR !== "blitz-uppcoder" || private_env.LEGAJO_DEMO_ALOJADA !== "1") return false;
	try {
		return servicioMoodleDePrueba(private_env, "MOODLE_AULA_TOKEN").cursoId === cursoId;
	} catch {
		return false;
	}
}
async function publicarNucleo(curso, uid, ids, id, revision) {
	if (!sincronizacionDisponible(curso) || !await puedeEvaluarCurso(uid, curso)) return false;
	const api = servicioMoodleDePrueba(private_env, "MOODLE_AULA_TOKEN");
	const guardado = await db.transaction(async (tx) => {
		const [c] = await tx.select().from(nucleosAula).where(and(eq(nucleosAula.id, id), eq(nucleosAula.usuarioId, uid), eq(nucleosAula.cursoMoodleId, curso), eq(nucleosAula.revision, revision))).for("update");
		if (!c || c.tipo === "moodle") return null;
		const valores = (await tx.select().from(notasNucleo).where(and(eq(notasNucleo.nucleoId, id), inArray(notasNucleo.alumnoId, ids)))).filter((f) => f.intento !== null);
		if (!valores.length) return null;
		const nombre = "Alere · " + (c.tipo === "oral" ? "Oral" : "Evaluación") + " · " + c.nucleo + " · " + c.anio + " #" + id;
		const campos = {
			courseid: curso,
			clave: c.clave,
			nombre
		};
		valores.forEach((f, i) => {
			const clave = "notas[" + i + "]";
			campos[clave + "[userid]"] = f.alumnoId;
			campos[clave + "[nota]"] = f.intento;
			campos[clave + "[anterior]"] = f.enviada ?? -1;
		});
		const resultado = await api.llamar("local_legajonotas_publicar", campos, respuesta);
		if (resultado.idnumber !== "ALERE-SUM-" + c.clave || c.itemId && c.itemId !== resultado.itemid) throw new Error("Columna inesperada.");
		const estados = new Map(resultado.filas.map((r) => [r.userid, r.estado]));
		if (estados.size !== valores.length || resultado.filas.length !== valores.length || valores.some((f) => !estados.has(f.alumnoId))) throw new Error("Respuesta incompleta.");
		await tx.update(nucleosAula).set({ itemId: resultado.itemid }).where(eq(nucleosAula.id, id));
		const correctos = valores.filter((f) => [
			"creada",
			"actualizada",
			"igual"
		].includes(estados.get(f.alumnoId)));
		for (const f of correctos) await tx.update(notasNucleo).set({ enviada: f.intento }).where(and(eq(notasNucleo.id, f.id), eq(notasNucleo.nucleoId, id)));
		return {
			item: resultado.itemid,
			valores,
			completo: correctos.length === valores.length
		};
	});
	if (!guardado?.completo) return false;
	const lectura = await leerSumativas(curso, ids, { padronCompleto: true });
	return guardado.valores.every((f) => lectura.porAlumno[f.alumnoId]?.[guardado.item] === f.intento);
}
//#endregion
//#region src/routes/cursos/[id]/evaluaciones/+page.server.ts
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const acceso = await accesoAula(locals.usuario?.usuarioId, Number(params.id));
	const { curso, usuarioId, alumnos, edita } = acceso;
	const hoy = hoyDeClase();
	const actual = Number(hoy.slice(0, 4));
	const anio = Number(url.searchParams.get("anio") ?? actual);
	if (!Number.isInteger(anio) || anio < 2e3 || anio > actual) error(400, "Ciclo lectivo inválido.");
	const docentes = await autores(acceso, anio);
	const docente = Number(url.searchParams.get("docente") ?? (edita ? usuarioId : docentes[0]?.id ?? 0));
	if (docentes.length ? !docentes.some((d) => d.id === docente) : docente !== 0) error(403, "Docente no disponible en este curso.");
	const editable = edita && docente === usuarioId;
	const ids = alumnos.map((a) => a.id);
	const s = await leerSumativas(curso.id, ids, { padronCompleto: true });
	const columnas = await columnasDe(curso.id, docente, anio, ids, s);
	const seleccion = Number(url.searchParams.get("columna") ?? columnas[0]?.id ?? 0);
	const elegida = columnas.find((c) => c.id === seleccion);
	if (seleccion !== 0 && !elegida) error(404, "Columna no disponible.");
	const catalogo = editable ? descontarVinculadas(s, columnas).items : [];
	const estado = url.searchParams.get("resultado");
	const guardado = editable && elegida && String(elegida.revision) === url.searchParams.get("guardado") ? estado === "revisar" ? "Guardada en Legajo. Falta confirmar el envío completo. Revisá las filas antes de reintentar." : estado === "publicada" && Object.values(elegida.filas).every((f) => f.vigente === null || f.sync === "Sincronizada") ? "Guardada en Legajo y verificada en Moodle." : elegida.tipo === "moodle" ? "Actividad vinculada. Las notas de origen se consultan al abrir la planilla." : "Columna guardada en Legajo." : "";
	return {
		curso,
		alumnos,
		docente,
		docentes,
		editable,
		anio,
		hoy,
		sincroniza: editable && sincronizacionDisponible(curso.id),
		seleccion,
		columnas,
		catalogo,
		guardado
	};
};
var actions = { default: async ({ locals, params, request }) => {
	const { curso, usuarioId, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
	const entrada = esquemaNucleo.safeParse(leerFormulario(await request.formData(), "datos"));
	const hoy = hoyDeClase();
	if (!entrada.success || !fechaDeClaseValida(entrada.data.fecha)) return fail(400, { mensaje: "Revisá el núcleo, la fecha y los valores enteros del 1 al 10." });
	const d = entrada.data;
	if (d.docente !== usuarioId || d.enviar && !sincronizacionDisponible(curso.id)) return fail(403, { mensaje: "La acción no está habilitada para este docente y curso." });
	const ids = alumnos.map((a) => a.id);
	if (!mismoPadron(ids, d.filas)) return fail(409, { mensaje: "La matrícula cambió. Volvé a abrir la planilla." });
	const s = d.tipo === "moodle" ? await leerSumativas(curso.id, ids, { padronCompleto: true }) : {
		items: [],
		porAlumno: {},
		sinLectura: []
	};
	let guardada;
	try {
		guardada = await guardarNucleo(curso.id, d, s, hoy);
	} catch (err) {
		if (err instanceof ErrorPlanilla) return fail(409, { mensaje: err.message });
		if (conflicto(err)) return fail(409, { mensaje: "Ya existe ese núcleo o actividad para este docente y año. Revisá la planilla." });
		return fail(503, { mensaje: "No se pudo confirmar la carga de notas. Volvé a abrir la columna antes de reintentar." });
	}
	const { id, revision } = guardada;
	let resultado = "local";
	if (d.enviar) resultado = await publicarNucleo(curso.id, usuarioId, ids, id, revision).catch(() => false) ? "publicada" : "revisar";
	redirect(303, "/cursos/" + curso.id + "/evaluaciones?anio=" + d.anio + "&docente=" + usuarioId + "&columna=" + id + "&guardado=" + revision + "&resultado=" + resultado + "#notas");
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 29;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-WyqVj0dM.js')).default;
const server_id = "src/routes/cursos/[id]/evaluaciones/+page.server.ts";
const imports = ["_app/immutable/nodes/29.BhsZLX3z.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/NK1HZHxd.js","_app/immutable/chunks/Dz3xdu4M.js"];
const stylesheets = ["_app/immutable/assets/ReglasCordoba.Day-FB65.css","_app/immutable/assets/29.B2UYYRm7.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=29-B4hXmnJV.js.map
