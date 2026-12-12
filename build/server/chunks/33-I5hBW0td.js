import { d as db, B as criteriosAula, t as observaciones, C as clasesAula } from './db-EpmJEgiT.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { l as leerSumativas, c as columnasDe, d as descontarVinculadas, a as autores } from './nucleos-LHpDueQb.js';
import { a as accesoAula, n as numeroFormulario, l as leerFormulario, c as conflicto, b as asistenciaCurso } from './registroAula-Du70Q_ha.js';
import { a as criterioSchema, l as leerItems } from './procedimental-CFfMUZKS.js';
import { fail, redirect, error } from '@sveltejs/kit';
import { and, eq, inArray, gte, lte, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';
import 'zod';
import 'node:crypto';
import './authz-DlvN1z8g.js';

//#region src/routes/cursos/[id]/promedio/+page.server.ts
var actual = () => Number(hoyDeClase().slice(0, 4));
var valido = (n) => Number.isInteger(n) && n >= 2e3 && n <= actual();
var clave = (curso, docente, anio) => and(eq(criteriosAula.cursoMoodleId, curso), eq(criteriosAula.usuarioId, docente), eq(criteriosAula.anio, anio));
var load = async ({ locals, params, url, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const acceso = await accesoAula(locals.usuario?.usuarioId, Number(params.id));
	const { curso, usuarioId, alumnos: padron, edita } = acceso;
	const anio = Number(url.searchParams.get("anio") ?? actual());
	if (!valido(anio)) error(400, "Ciclo lectivo inválido.");
	const docentes = await autores(acceso, anio);
	const docente = Number(url.searchParams.get("docente") ?? (edita ? usuarioId : docentes[0]?.id ?? 0));
	if (docentes.length ? !docentes.some((d) => d.id === docente) : docente !== 0) error(403, "Docente no disponible para este curso.");
	const alumno = Number(url.searchParams.get("alumno") ?? 0);
	const ids = padron.map((a) => a.id);
	if (alumno !== 0 && !ids.includes(alumno)) error(404, "El estudiante no figura en la matrícula.");
	const desde = anio + "-01-01", hasta = anio + "-12-31";
	const [sumativas, [config], registros, asistencia] = await Promise.all([
		leerSumativas(curso.id, ids, { padronCompleto: true }),
		db.select().from(criteriosAula).where(clave(curso.id, docente, anio)).limit(1),
		db.select({
			alumnoId: observaciones.alumnoMoodleId,
			fecha: observaciones.fecha,
			claseId: observaciones.claseId,
			bloque: clasesAula.bloque,
			tareaCompleta: observaciones.tareaCompleta,
			participacion: observaciones.participacion,
			actitud: observaciones.actitud,
			celular: observaciones.celular,
			llegadaTarde: observaciones.llegadaTarde,
			trabajoAulico: observaciones.trabajoAulico
		}).from(observaciones).leftJoin(clasesAula, eq(clasesAula.id, observaciones.claseId)).where(and(eq(observaciones.usuarioId, docente), eq(observaciones.cursoMoodleId, curso.id), inArray(observaciones.alumnoMoodleId, ids), gte(observaciones.fecha, desde), lte(observaciones.fecha, hasta))).orderBy(desc(observaciones.fecha), desc(clasesAula.bloque)),
		asistenciaCurso(curso.id, desde, hasta)
	]);
	const editable = edita && docente === usuarioId;
	const columnas = await columnasDe(curso.id, docente, anio, ids, sumativas);
	const disponibles = descontarVinculadas(sumativas, columnas);
	const criterio = config ? {
		desde: config.desde,
		hasta: config.hasta,
		peso: config.peso,
		puntuales: config.puntuales,
		items: leerItems(config.items).filter((id) => !sumativas.replicas?.[id] && !columnas.some((c) => c.itemId === id))
	} : {
		desde,
		hasta,
		peso: 30,
		puntuales: false,
		items: []
	};
	const alumnos = padron.map((a) => ({
		...a,
		registros: [],
		excluidas: 0
	}));
	const porId = new Map(alumnos.map((a) => [a.id, a]));
	for (const { alumnoId, ...r } of registros) {
		const a = porId.get(alumnoId);
		if (!a || !editable && !criterio.puntuales && r.claseId === null) continue;
		if (asistencia.ausentes.has(r.fecha + "/" + alumnoId)) a.excluidas++;
		else a.registros.push(r);
	}
	return {
		curso,
		alumnos,
		docente,
		docentes,
		editable,
		anio,
		criterio,
		revision: config?.revision ?? 0,
		columnas,
		sumativas: disponibles,
		alumno,
		guardado: editable && !!config && url.searchParams.get("guardado") === String(config.revision)
	};
};
var desactualizado = () => fail(409, { mensaje: "Los criterios se actualizaron en otra ventana. Recargá antes de guardar." });
var actions = { default: async ({ locals, params, request }) => {
	const { curso, usuarioId, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
	const form = await request.formData();
	if (numeroFormulario(form, "docente") !== usuarioId) return fail(403, { mensaje: "Solo podés editar tu propia ponderación." });
	const anio = numeroFormulario(form, "anio");
	const revision = numeroFormulario(form, "revision");
	const datos = criterioSchema.safeParse(leerFormulario(form, "criterio"));
	if (!valido(anio) || revision < 0 || !datos.success || Number(datos.data.desde.slice(0, 4)) !== anio) return fail(400, { mensaje: "Revisá el intervalo del ciclo lectivo, los porcentajes y las actividades." });
	const { items, ...preferencias } = datos.data;
	const condicion = clave(curso.id, usuarioId, anio);
	const [anterior] = await db.select().from(criteriosAula).where(condicion).limit(1);
	if ((anterior?.revision ?? 0) !== revision) return desactualizado();
	const previos = new Set(leerItems(anterior?.items));
	const nuevos = items.filter((id) => !previos.has(id));
	if (items.length) {
		const catalogo = await leerSumativas(curso.id, alumnos.map((a) => a.id), { padronCompleto: true });
		const columnas = await columnasDe(curso.id, usuarioId, anio, alumnos.map((a) => a.id), catalogo);
		const disponibles = descontarVinculadas(catalogo, columnas);
		if (items.some((id) => catalogo.replicas?.[id] || columnas.some((c) => c.itemId === id))) return fail(409, { mensaje: "Una actividad ya forma parte de un núcleo. Actualizá la página para evitar duplicados." });
		if (nuevos.some((id) => !disponibles.items.some((i) => i.id === id))) return fail(409, { mensaje: "No se pudieron validar todas las actividades en Moodle. Revisá el listado antes de guardar." });
	}
	const valores = {
		...preferencias,
		items: JSON.stringify(items),
		revision: revision + 1
	};
	try {
		if (anterior) {
			const [resultado] = await db.update(criteriosAula).set(valores).where(and(condicion, eq(criteriosAula.revision, revision)));
			if (resultado.affectedRows !== 1) return desactualizado();
		} else await db.insert(criteriosAula).values({
			...valores,
			usuarioId,
			cursoMoodleId: curso.id,
			anio
		});
	} catch (err) {
		if (conflicto(err)) return desactualizado();
		return fail(503, { mensaje: "No se pudo guardar la ponderación. Volvé a intentar." });
	}
	redirect(303, "/cursos/" + curso.id + "/promedio?anio=" + anio + "&docente=" + usuarioId + "&guardado=" + (revision + 1));
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 33;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-GaXcdJe2.js')).default;
const server_id = "src/routes/cursos/[id]/promedio/+page.server.ts";
const imports = ["_app/immutable/nodes/33.IWQZNfg_.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/Bgp2Jxb8.js","_app/immutable/chunks/BZAwvXos.js","_app/immutable/chunks/DMtW41YZ.js"];
const stylesheets = ["_app/immutable/assets/ReglasCordoba.Day-FB65.css","_app/immutable/assets/33.BAZklN6E.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=33-I5hBW0td.js.map
