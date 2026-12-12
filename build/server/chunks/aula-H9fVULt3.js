import { d as db, b as agrupamientoSesiones, k as agrupamientoVotos, n as aulaPlanos } from './db-EpmJEgiT.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { o as divisionDe, d as divisiones } from './agrupamientos-6n6G5gNY.js';
import { and, eq, lte, gte, isNotNull, sql, inArray, desc } from 'drizzle-orm';

//#region src/lib/server/services/aula.ts
function parseBancos(raw, padron) {
	try {
		const lista = JSON.parse(raw);
		if (!Array.isArray(lista)) return [];
		const actuales = new Map(padron.map(({ id, nombre }) => [id, {
			id,
			nombre
		}]));
		const bancos = [];
		for (const banco of lista) {
			if (!Array.isArray(banco) || !banco.length || banco.length > 2) return [];
			bancos.push(banco.map((a) => {
				if (!a || typeof a !== "object" || !("id" in a)) return null;
				if (typeof a.id !== "number" && typeof a.id !== "string") return null;
				const id = Number(a.id);
				const alumno = actuales.get(id);
				actuales.delete(id);
				return alumno ?? null;
			}));
		}
		return bancos;
	} catch {
		return [];
	}
}
async function vigentes(bases) {
	const hoy = hoyDeClase();
	return db.select({
		cursoMoodleId: aulaPlanos.cursoMoodleId,
		columnas: aulaPlanos.columnas,
		bancosJson: aulaPlanos.bancosJson,
		sesionId: agrupamientoSesiones.id,
		divisionId: agrupamientoSesiones.divisionId,
		fecha: sql`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`,
		hasta: agrupamientoSesiones.hasta
	}).from(aulaPlanos).innerJoin(agrupamientoSesiones, and(eq(aulaPlanos.sesionId, agrupamientoSesiones.id), eq(agrupamientoSesiones.cursoMoodleId, aulaPlanos.cursoMoodleId))).where(and(inArray(aulaPlanos.cursoMoodleId, bases), eq(aulaPlanos.vigente, true), eq(aulaPlanos.origen, "votacion"), eq(agrupamientoSesiones.tipo, "bancos"), eq(agrupamientoSesiones.estado, "cerrada"), isNotNull(agrupamientoSesiones.grupoId), eq(agrupamientoSesiones.finalizado, false), lte(agrupamientoSesiones.fecha, hoy), gte(agrupamientoSesiones.hasta, hoy))).orderBy(desc(agrupamientoSesiones.fecha), desc(aulaPlanos.createdAt), desc(aulaPlanos.id));
}
function buscar(planos, division) {
	return planos.find((p) => p.cursoMoodleId === division.cursoBaseId && p.divisionId === division.id) ?? null;
}
async function aulaDe(materia) {
	const division = await divisionDe(materia);
	return {
		division,
		plano: division ? buscar(await vigentes([division.cursoBaseId]), division) : null
	};
}
async function planoVigente(materia) {
	return (await aulaDe(materia)).plano;
}
async function votacionDeBancos(division) {
	const hoy = hoyDeClase();
	const [sesion] = await db.select().from(agrupamientoSesiones).where(and(eq(agrupamientoSesiones.tipo, "bancos"), eq(agrupamientoSesiones.divisionId, division.id), eq(agrupamientoSesiones.cursoMoodleId, division.cursoBaseId), eq(agrupamientoSesiones.estado, "abierta"), eq(agrupamientoSesiones.finalizado, false), lte(agrupamientoSesiones.fecha, hoy), gte(agrupamientoSesiones.hasta, hoy))).limit(1);
	return sesion ?? null;
}
async function restriccionesDeTrabajo(cursoId, uid, verTodas) {
	const hoy = hoyDeClase();
	return (await db.select({
		votanteMoodleId: agrupamientoVotos.votanteMoodleId,
		bloqueadoMoodleId: agrupamientoVotos.bloqueadoMoodleId
	}).from(agrupamientoSesiones).innerJoin(agrupamientoVotos, eq(agrupamientoSesiones.id, agrupamientoVotos.sesionId)).where(and(eq(agrupamientoSesiones.cursoMoodleId, cursoId), eq(agrupamientoSesiones.tipo, "trabajo"), eq(agrupamientoSesiones.finalizado, false), lte(agrupamientoSesiones.fecha, hoy), gte(agrupamientoSesiones.hasta, hoy), isNotNull(agrupamientoVotos.bloqueadoMoodleId), verTodas ? void 0 : eq(agrupamientoSesiones.createdBy, uid)))).map((f) => ({
		...f,
		votanteNombre: "",
		bloqueadoNombre: null,
		calificaciones: []
	}));
}
/** La ficha de gabinete recibe solo materias permitidas con matrícula verificada. */
async function companerosDeBanco(alumnoMoodleId, cursos) {
	if (!cursos.length) return null;
	const porMateria = /* @__PURE__ */ new Map();
	for (const d of await divisiones()) for (const id of d.materias) porMateria.set(id, d);
	const bases = new Set(cursos.flatMap((c) => {
		const division = porMateria.get(c.id);
		return division ? [division.cursoBaseId] : [];
	}));
	if (!bases.size) return null;
	const planos = await vigentes([...bases]);
	for (const curso of cursos) {
		const division = porMateria.get(curso.id);
		if (!division) continue;
		const p = buscar(planos, division);
		if (!p) continue;
		const bancos = parseBancos(p.bancosJson, curso.alumnos);
		const i = bancos.findIndex((b) => b.some((a) => a?.id === alumnoMoodleId));
		if (i < 0) continue;
		return {
			cursoNombre: curso.nombre ?? division.nombre,
			cursoMoodleId: curso.id,
			banco: i + 1,
			companeros: bancos[i].filter((a) => a !== null && a.id !== alumnoMoodleId)
		};
	}
	return null;
}

export { aulaDe as a, planoVigente as b, companerosDeBanco as c, parseBancos as p, restriccionesDeTrabajo as r, votacionDeBancos as v };
//# sourceMappingURL=aula-H9fVULt3.js.map
