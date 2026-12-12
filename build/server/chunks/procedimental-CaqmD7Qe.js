import { d as db, n as faltasAlumnos, x as faltas } from './db-DA1orqoS.js';
import { p as puedeEvaluarCurso, d as puedeVerEvidenciasDeGabinete } from './authz-BzGP6BN0.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-DeIH_P4j.js';
import { redirect, error } from '@sveltejs/kit';
import { sql, eq, and, inArray, gte, lte } from 'drizzle-orm';
import { z } from 'zod';

//#region src/lib/server/services/registroAula.ts
async function accesoAula(uid, cursoId, soloEdicion = false) {
	if (!uid) redirect(303, "/auth");
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) error(400, "Curso inválido.");
	const edita = await puedeEvaluarCurso(uid, cursoId);
	const gabinete = !soloEdicion && await puedeVerEvidenciasDeGabinete(uid, cursoId);
	if (!edita && !gabinete) error(403, "Sin permiso para evaluar en este curso.");
	const [cursos, matricula] = await Promise.all([listarCursos(true), listarAlumnosDeCurso(cursoId)]).catch(() => error(503, "No se pudo verificar la matrícula con Moodle. Volvé a intentar."));
	const c = cursos.find((c) => c.id === cursoId);
	if (!c) error(404, "Curso no disponible.");
	return {
		usuarioId: uid,
		curso: {
			id: cursoId,
			nombre: (c.displayname || c.fullname).trim().slice(0, 200)
		},
		alumnos: matricula.map((a) => ({
			id: a.id,
			nombre: a.fullname.trim().slice(0, 200)
		})),
		edita,
		gabinete
	};
}
async function asistenciaCurso(cursoId, desde, hasta) {
	const datos = await db.select({
		fecha: sql`date_format(${faltas.fecha}, '%Y-%m-%d')`,
		tipo: faltas.tipo,
		id: faltasAlumnos.alumnoMoodleId
	}).from(faltas).innerJoin(faltasAlumnos, eq(faltasAlumnos.faltaId, faltas.id)).where(and(eq(faltas.cursoMoodleId, cursoId), eq(faltas.visibilidad, "publica"), inArray(faltas.tipo, ["ausente", "retraso"]), gte(faltas.fecha, desde), lte(faltas.fecha, hasta)));
	const ausentes = /* @__PURE__ */ new Set(), tarde = /* @__PURE__ */ new Set();
	for (const d of datos) (d.tipo === "ausente" ? ausentes : tarde).add(d.fecha + "/" + d.id);
	return {
		ausentes,
		tarde
	};
}
function leerFormulario(form, clave) {
	const valor = form.get(clave);
	if (typeof valor !== "string" || valor.length > 12e4) return null;
	try {
		return JSON.parse(valor);
	} catch {
		return null;
	}
}
function numeroFormulario(form, clave) {
	const valor = form.get(clave);
	return typeof valor === "string" && /^\d{1,9}$/.test(valor) ? Number(valor) : -1;
}
function conflicto(err) {
	const causa = err?.cause ?? err;
	return ["ER_DUP_ENTRY", "ER_LOCK_DEADLOCK"].includes(String(causa?.code));
}

//#region src/lib/aula/procedimental.ts
var campos = [
	"conducta",
	"tarea",
	"participacion",
	"celular",
	"tarde",
	"trabajo"
];
var escala = z.number().int().min(1).max(5).nullable();
var fila = z.object({
	id: z.number().int().positive(),
	incluir: z.boolean(),
	conducta: escala,
	tarea: z.boolean().nullable(),
	participacion: escala,
	celular: z.number().int().min(0).max(3).nullable(),
	tarde: z.boolean().nullable(),
	trabajo: escala
}).strict();
var esquemaPlan = z.object({
	activos: z.array(z.enum(campos)).min(1).max(campos.length),
	filas: z.array(fila).min(1).max(500)
}).strict();
function validarPlan(plan, padron) {
	const activos = new Set(plan.activos);
	const grupos = new Map(padron.map((a) => [a.id, a]));
	if (activos.size !== plan.activos.length) return "Hay criterios repetidos.";
	if (plan.filas.length !== grupos.size) return "Cambió la matrícula. Revisá el curso antes de confirmar.";
	if (!plan.filas.some((f) => f.incluir)) return "Incluí al menos a un estudiante.";
	for (const f of plan.filas) {
		const a = grupos.get(f.id);
		if (!a || !grupos.delete(f.id)) return "La nómina está duplicada o cambió la matrícula.";
		if (a.ausente && f.incluir) return "Hay una ausencia registrada en Preceptoría. Actualizá la planilla.";
		if (f.incluir && a.tarde && activos.has("tarde") && f.tarde !== true) return "Preceptoría registró una llegada tarde. Actualizá la planilla.";
		for (const c of campos) if (f[c] !== null !== (f.incluir && activos.has(c))) return "Revisá los criterios activos de cada fila.";
	}
	return null;
}
var criterioSchema = z.object({
	peso: z.number().int().min(0).max(100),
	puntuales: z.boolean(),
	items: z.array(z.number().int().positive()).max(500).refine((a) => new Set(a).size === a.length),
	desde: z.string().date(),
	hasta: z.string().date()
}).strict().refine((c) => c.desde <= c.hasta && c.desde.slice(0, 4) === c.hasta.slice(0, 4));
function leerItems(raw) {
	if (!raw) return [];
	try {
		return z.array(z.number().int().positive()).max(500).parse(JSON.parse(raw));
	} catch {
		return [];
	}
}
function estadoPromedio(registros, notas, criterio) {
	const tomadas = registros.filter((r) => r.fecha >= criterio.desde && r.fecha <= criterio.hasta && (criterio.puntuales || r.claseId !== null));
	let hechas = 0, tareas = 0, participaciones = 0, puntos = 0;
	for (const r of tomadas) {
		if (r.tareaCompleta != null) {
			tareas++;
			if (r.tareaCompleta) hechas++;
		}
		if (r.participacion != null) {
			participaciones++;
			puntos += r.participacion;
		}
	}
	const obtenidos = hechas * 5 + puntos;
	const posibles = (tareas + participaciones) * 5;
	const procedimental = posibles === 0 ? null : 10 * obtenidos / posibles;
	const validas = criterio.items.map((id) => notas[id]).filter((v) => Number.isFinite(v) && v >= 0 && v <= 10);
	const sumativa = validas.length && validas.length === criterio.items.length ? validas.reduce((s, n) => s + n, 0) / validas.length : null;
	const peso = criterio.peso;
	return {
		procedimiento: procedimental,
		sumativa,
		final: peso > 0 && procedimental === null || peso < 100 && sumativa === null ? null : ((procedimental ?? 0) * peso + (sumativa ?? 0) * (100 - peso)) / 100,
		obtenidos,
		posibles,
		hechas,
		tareas,
		participaciones,
		puntos,
		notasValidas: validas.length,
		tomadas
	};
}

export { accesoAula as a, campos as b, conflicto as c, asistenciaCurso as d, esquemaPlan as e, criterioSchema as f, leerItems as g, estadoPromedio as h, leerFormulario as l, numeroFormulario as n, validarPlan as v };
//# sourceMappingURL=procedimental-CaqmD7Qe.js.map
