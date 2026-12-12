import { t as observaciones, d as db } from './db-EpmJEgiT.js';
import { m as esStaff, s as esDirectivoOAdmin, t as alcanceCursos } from './authz-DlvN1z8g.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { f as fechaDeClaseValida } from './fecha2-C5R1YQ7I.js';
import { error } from '@sveltejs/kit';
import { eq, inArray, like, and, or, desc, sql } from 'drizzle-orm';
import { z } from 'zod';

//#region src/lib/informes/puntual.ts
var escala = z.number().int().min(1).max(5).nullish();
var IndicadoresPuntuales = z.object({
	actitud: escala,
	trabajoAulico: escala,
	tareaCompleta: z.boolean().nullish(),
	participacion: escala,
	celular: z.number().int().min(0).max(3).nullish(),
	llegadaTarde: z.boolean().nullish()
});
function tieneIndicadores(datos) {
	return IndicadoresPuntuales.keyof().options.some((campo) => datos[campo] != null);
}
function leerIndicadores(form) {
	const leer = (campo) => {
		const entradas = form.getAll(campo);
		if (!entradas.length) return null;
		if (entradas.length !== 1) return NaN;
		const valor = entradas[0];
		if (valor === "true" || valor === "false") return valor === "true";
		return typeof valor === "string" && /^[0-5]$/.test(valor) ? Number(valor) : NaN;
	};
	return IndicadoresPuntuales.safeParse(Object.fromEntries(IndicadoresPuntuales.keyof().options.map((campo) => [campo, leer(campo)])));
}
//#endregion
//#region src/lib/server/services/observaciones.ts
var ObservacionSchema = IndicadoresPuntuales.extend({
	alumnoMoodleId: z.number().int().positive(),
	alumnoNombre: z.string().min(1).max(200),
	cursoMoodleId: z.number().int().positive(),
	cursoNombre: z.string().min(1).max(200),
	observacionTexto: z.string().trim().max(500).optional().nullable(),
	fecha: z.string().refine((val) => fechaDeClaseValida(val), "Elegí una fecha válida hasta hoy.")
});
var ObservacionBaseSchema = ObservacionSchema.omit({
	alumnoMoodleId: true,
	alumnoNombre: true
});
function escapeLike(s) {
	return s.replace(/[\\%_]/g, "\\$&");
}
async function crearObservacion(usuarioId, input) {
	const validated = ObservacionSchema.parse(input);
	const result = await db.insert(observaciones).values({
		usuarioId,
		...validated
	});
	return Number(result[0].insertId);
}
async function crearObservacionesBulk(usuarioId, alumnos, base) {
	if (alumnos.length === 0) return 0;
	const validatedBase = ObservacionBaseSchema.parse(base);
	const rows = alumnos.map((a) => ({
		usuarioId,
		alumnoMoodleId: a.alumnoMoodleId,
		alumnoNombre: a.alumnoNombre,
		...validatedBase
	}));
	await db.insert(observaciones).values(rows);
	return rows.length;
}
async function obtenerHistorialFiltrado(opts) {
	const { limit = 20, offset = 0 } = opts;
	const [staff, supervision, cursosPermitidos] = await Promise.all([
		esStaff(opts.usuarioId),
		esDirectivoOAdmin(opts.usuarioId),
		alcanceCursos(opts.usuarioId)
	]);
	if (!staff) error(403, "El historial está reservado al personal de la institución.");
	if (cursosPermitidos?.length === 0) return {
		observaciones: [],
		total: 0
	};
	const conditions = [];
	if (!supervision) conditions.push(eq(observaciones.usuarioId, opts.usuarioId));
	if (cursosPermitidos) conditions.push(inArray(observaciones.cursoMoodleId, cursosPermitidos));
	if (opts.alumno) conditions.push(like(observaciones.alumnoNombre, `%${escapeLike(opts.alumno)}%`));
	if (opts.curso) conditions.push(like(observaciones.cursoNombre, `%${escapeLike(opts.curso)}%`));
	const conRegistros = await db.selectDistinct({ id: observaciones.cursoMoodleId }).from(observaciones).where(and(...conditions));
	if (!conRegistros.length) return {
		observaciones: [],
		total: 0
	};
	const ids = new Set(conRegistros.map((c) => c.id));
	const cursos = (await listarCursos(true).catch(() => error(503, "No se pudo verificar el catálogo de Moodle."))).filter((c) => ids.has(c.id));
	const reglas = [];
	const padrones = /* @__PURE__ */ new Map();
	for (let i = 0; i < cursos.length; i += 4) await Promise.all(cursos.slice(i, i + 4).map(async (curso) => {
		const filas = await listarAlumnosDeCurso(curso.id).catch(() => error(503, "No se pudo verificar la matrícula en Moodle."));
		const alumnos = new Map(filas.map((a) => [a.id, a.fullname]));
		if (alumnos.size) padrones.set(curso.id, {
			nombre: curso.displayname || curso.fullname,
			alumnos
		});
	}));
	for (const [id, padron] of padrones) reglas.push(and(eq(observaciones.cursoMoodleId, id), inArray(observaciones.alumnoMoodleId, [...padron.alumnos.keys()])));
	if (!reglas.length) return {
		observaciones: [],
		total: 0
	};
	const where = and(...conditions, or(...reglas));
	const [rows, totalResult] = await Promise.all([db.select().from(observaciones).where(where).orderBy(desc(observaciones.fecha), desc(observaciones.id)).limit(limit).offset(offset), db.select({ count: sql`count(*)` }).from(observaciones).where(where)]);
	return {
		observaciones: rows.map((obs) => {
			const padron = padrones.get(obs.cursoMoodleId);
			return {
				...obs,
				alumnoNombre: padron.alumnos.get(obs.alumnoMoodleId),
				cursoNombre: padron.nombre
			};
		}),
		total: Number(totalResult[0]?.count ?? 0)
	};
}

export { ObservacionBaseSchema as O, ObservacionSchema as a, crearObservacion as b, crearObservacionesBulk as c, leerIndicadores as l, obtenerHistorialFiltrado as o, tieneIndicadores as t };
//# sourceMappingURL=observaciones-BHB11H2L.js.map
