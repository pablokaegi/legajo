import { d as db, j as gabineteCasos, u as usuarios, z as gabineteIntervenciones, r as roles, x as faltas, n as faltasAlumnos, p as amonestaciones, o as observaciones } from './db-DA1orqoS.js';
import { o as alcanceGabinete } from './authz-BzGP6BN0.js';
import { f as filtroCasos } from './acceso-D3Qfoalm.js';
import { c as categoriasValidas, p as parseCategorias } from './categorias-pYssDZGU.js';
import { f as fechaMasDias, D as DIAS_REVISION } from './guia-D318rbxm.js';
import { a as listarSesionesDelCurso, m as modoDe, b as listarVotos, c as analizarRelacionesSociales, d as construirGrafo } from './agrupamientos-mi29n924.js';
import { a as obtenerNotasMoodle } from './perfilAlumnos-CqThiJOZ.js';
import { sql, and, ne, lt, eq, desc, inArray, isNull } from 'drizzle-orm';

//#region src/lib/server/gabinete/alerta.ts
var UMBRALES = {
	ausenciasAtencion: 2,
	ausenciasAlerta: 4,
	retrasosAtencion: 4,
	notaAlerta: 60,
	notaAtencion: 70,
	observacionBaja: 2
};
function asistencia(d) {
	const a = d.ausenciasRecientes;
	if (a >= UMBRALES.ausenciasAlerta) return {
		nivel: "alerta",
		detalle: `${a} ausencias en los últimos 30 días (${d.ausenciasCiclo} en el ciclo).`
	};
	if (a >= UMBRALES.ausenciasAtencion) return {
		nivel: "atencion",
		detalle: `${a} ausencias en los últimos 30 días (${d.ausenciasCiclo} en el ciclo).`
	};
	if (d.retrasosRecientes >= UMBRALES.retrasosAtencion) return {
		nivel: "atencion",
		detalle: `${d.retrasosRecientes} llegadas tarde en los últimos 30 días.`
	};
	return {
		nivel: "ok",
		detalle: `${a} ausencias en 30 días (${d.ausenciasCiclo} en el ciclo).`
	};
}
function conducta(d) {
	const { leve, mediana, grave } = d.amonestaciones;
	const total = leve + mediana + grave;
	const partes = [];
	if (grave) partes.push(`${grave} grave${grave > 1 ? "s" : ""}`);
	if (mediana) partes.push(`${mediana} mediana${mediana > 1 ? "s" : ""}`);
	if (leve) partes.push(`${leve} leve${leve > 1 ? "s" : ""}`);
	const resumen = total ? `Amonestaciones en 60 días: ${partes.join(", ")}.` : "";
	if (grave >= 1 || total >= 3) return {
		nivel: "alerta",
		detalle: resumen
	};
	if (total >= 1) return {
		nivel: "atencion",
		detalle: resumen
	};
	if (d.actitud != null && d.actitud <= UMBRALES.observacionBaja) return {
		nivel: "atencion",
		detalle: `Conducta observada baja (promedio ${d.actitud} de 5).`
	};
	return {
		nivel: "ok",
		detalle: "Sin amonestaciones recientes."
	};
}
function rendimiento(d) {
	if (d.nota != null) {
		if (d.nota < UMBRALES.notaAlerta) return {
			nivel: "alerta",
			detalle: `Nota en Moodle: ${Math.round(d.nota)}.`
		};
		if (d.nota < UMBRALES.notaAtencion) return {
			nivel: "atencion",
			detalle: `Nota en Moodle: ${Math.round(d.nota)}.`
		};
	}
	if (d.tareasOk != null && d.tareasOk < 50) return {
		nivel: "atencion",
		detalle: `Completa el ${d.tareasOk}% de las tareas observadas.`
	};
	if (d.participacion != null && d.participacion <= UMBRALES.observacionBaja) return {
		nivel: "atencion",
		detalle: `Participación observada baja (promedio ${d.participacion} de 5).`
	};
	if (d.nota == null && d.tareasOk == null && d.participacion == null) return {
		nivel: "sin_datos",
		detalle: d.nota === void 0 ? "Sin observaciones (notas no consultadas)." : "Sin nota ni observaciones."
	};
	return {
		nivel: "ok",
		detalle: d.nota != null ? `Nota en Moodle: ${Math.round(d.nota)}.` : "Sin señales en observaciones."
	};
}
function vinculos(d) {
	const s = d.social;
	if (!s) return {
		nivel: "sin_datos",
		detalle: "Sin votación de agrupamientos reciente."
	};
	const rech = s.rechazos > 0 ? ` ${s.rechazos} pedido${s.rechazos > 1 ? "s" : ""} de no quedar juntos.` : "";
	if (s.sostenida) return {
		nivel: "alerta",
		detalle: `Señal de acompañamiento en al menos dos de las últimas tres nominaciones.${rech}`
	};
	if (s.exposicion >= 3 && s.recibidas === 0) return {
		nivel: "alerta",
		detalle: `No recibió elecciones (podían elegirlo ${s.exposicion}).${rech}`
	};
	if (s.rechazos >= 3) return {
		nivel: "alerta",
		detalle: `Recibió ${s.recibidas} de ${s.exposicion} elecciones.${rech}`
	};
	if (s.acompanar || s.rechazos >= 2) return {
		nivel: "atencion",
		detalle: `Recibió ${s.recibidas} de ${s.exposicion} elecciones posibles.${rech}`
	};
	return {
		nivel: "ok",
		detalle: `Recibió ${s.recibidas} de ${s.exposicion} elecciones posibles.${rech}`
	};
}
var PESO = {
	alerta: 2,
	atencion: 1,
	ok: 0,
	sin_datos: 0
};
function evaluarAlumno(d) {
	const fila = {
		id: d.id,
		nombre: d.nombre,
		asistencia: asistencia(d),
		conducta: conducta(d),
		rendimiento: rendimiento(d),
		vinculos: vinculos(d)
	};
	const puntos = PESO[fila.asistencia.nivel] + PESO[fila.conducta.nivel] + PESO[fila.rendimiento.nivel] + PESO[fila.vinculos.nivel];
	const nivel = puntos >= 4 ? 3 : puntos >= 2 ? 2 : 1;
	return {
		...fila,
		puntos,
		nivel
	};
}
/** Motivo de apertura de caso a partir de las áreas comprometidas. */
function motivoDesdeAlerta(f) {
	const lineas = [
		["Asistencia", f.asistencia],
		["Conducta", f.conducta],
		["Rendimiento", f.rendimiento],
		["Vínculos", f.vinculos]
	].filter(([, i]) => i.nivel === "alerta" || i.nivel === "atencion").map(([n, i]) => `• ${n} (${i.nivel === "alerta" ? "alerta" : "atención"}): ${i.detalle}`);
	return `Detectado por el sistema de alerta temprana (nivel ${f.nivel}).\n${lineas.join("\n")}`;
}
//#endregion
//#region src/lib/server/services/gabinete.ts
async function crearCaso(data) {
	const nivel = data.nivel ?? 2;
	const [res] = await db.insert(gabineteCasos).values({
		alumnoMoodleId: data.alumnoMoodleId,
		alumnoNombre: data.alumnoNombre,
		cursoMoodleId: data.cursoMoodleId,
		cursoNombre: data.cursoNombre,
		estado: data.estado ?? "derivado",
		nivel,
		motivo: data.motivo,
		categoriasJson: JSON.stringify(categoriasValidas(data.categorias ?? [])),
		fortalezas: data.fortalezas ?? null,
		origen: data.origen,
		derivadoPor: data.derivadoPor,
		proximaRevision: fechaMasDias(DIAS_REVISION[nivel] ?? 28)
	});
	return Number(res.insertId);
}
/** Caso abierto (no cerrado) más reciente del alumno, si existe. */
async function casoAbiertoDe(alumnoMoodleId, cursoId) {
	const [c] = await db.select().from(gabineteCasos).where(and(eq(gabineteCasos.alumnoMoodleId, alumnoMoodleId), ne(gabineteCasos.estado, "cerrado"), cursoId === null ? isNull(gabineteCasos.cursoMoodleId) : eq(gabineteCasos.cursoMoodleId, cursoId))).orderBy(desc(gabineteCasos.createdAt)).limit(1);
	return c ?? null;
}
/**
* Derivación de un docente/preceptor. Si el alumno ya tiene un caso abierto,
* se suma al registro de ese caso (no se duplica).
*/
async function registrarDerivacion(data) {
	const abierto = await casoAbiertoDe(data.alumnoMoodleId, data.cursoMoodleId);
	if (abierto) {
		await agregarIntervencion({
			casoId: abierto.id,
			tipo: "derivacion",
			fecha: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			descripcion: data.motivo + (data.fortalezas ? `\n\nFortalezas señaladas: ${data.fortalezas}` : ""),
			acuerdos: null,
			visibleFamilia: false,
			autorId: data.derivadoPor
		});
		const union = categoriasValidas([...parseCategorias(abierto.categoriasJson), ...data.categorias]);
		await actualizarCaso(abierto.id, { categoriasJson: JSON.stringify(union) });
		return {
			casoId: abierto.id,
			nuevo: false
		};
	}
	return {
		casoId: await crearCaso({
			...data,
			origen: "derivacion",
			estado: "derivado",
			nivel: 2
		}),
		nuevo: true
	};
}
async function listarCasos(filtros, ambito) {
	const conds = [filtroCasos(ambito)];
	if (filtros.estado === "abiertos") conds.push(ne(gabineteCasos.estado, "cerrado"));
	else if (filtros.estado) conds.push(eq(gabineteCasos.estado, filtros.estado));
	if (filtros.nivel) conds.push(eq(gabineteCasos.nivel, filtros.nivel));
	if (filtros.alumnoMoodleId) conds.push(eq(gabineteCasos.alumnoMoodleId, filtros.alumnoMoodleId));
	return db.select({
		caso: gabineteCasos,
		responsable: usuarios.nombre
	}).from(gabineteCasos).leftJoin(usuarios, eq(gabineteCasos.responsableId, usuarios.id)).where(conds.length ? and(...conds) : void 0).orderBy(desc(gabineteCasos.nivel), gabineteCasos.proximaRevision, desc(gabineteCasos.createdAt));
}
async function obtenerCaso(id, ambito) {
	const [row] = await db.select({
		caso: gabineteCasos,
		derivadoPorNombre: usuarios.nombre
	}).from(gabineteCasos).innerJoin(usuarios, eq(gabineteCasos.derivadoPor, usuarios.id)).where(and(eq(gabineteCasos.id, id), filtroCasos(ambito))).limit(1);
	if (!row) return null;
	const intervenciones = await db.select({
		i: gabineteIntervenciones,
		autor: usuarios.nombre
	}).from(gabineteIntervenciones).innerJoin(usuarios, eq(gabineteIntervenciones.autorId, usuarios.id)).where(eq(gabineteIntervenciones.casoId, id)).orderBy(desc(gabineteIntervenciones.fecha), desc(gabineteIntervenciones.createdAt));
	return {
		...row,
		intervenciones
	};
}
async function actualizarCaso(id, data) {
	const extra = {};
	if (data.estado === "cerrado") extra.cerradoAt = /* @__PURE__ */ new Date();
	else if (data.estado) extra.cerradoAt = null;
	await db.update(gabineteCasos).set({
		...data,
		...extra,
		updatedAt: /* @__PURE__ */ new Date()
	}).where(eq(gabineteCasos.id, id));
}
async function agregarIntervencion(data) {
	await db.insert(gabineteIntervenciones).values(data);
	await db.update(gabineteCasos).set({ updatedAt: /* @__PURE__ */ new Date() }).where(eq(gabineteCasos.id, data.casoId));
}
/** Personas que pueden ser responsables de un caso (gabinete y admin). */
async function listarEquipoGabinete(cursoId) {
	const rows = await db.selectDistinct({
		id: usuarios.id,
		nombre: usuarios.nombre
	}).from(usuarios).innerJoin(roles, eq(roles.usuarioId, usuarios.id)).where(and(inArray(roles.rol, ["gabinete", "admin"]), eq(usuarios.activo, true))).orderBy(usuarios.nombre);
	const elegibles = [];
	for (const persona of rows) {
		const ids = await alcanceGabinete(persona.id);
		if (ids === null || cursoId !== null && ids.includes(cursoId)) elegibles.push(persona);
	}
	return elegibles;
}
async function resumenTablero(ambito) {
	const filtro = filtroCasos(ambito);
	const hoy = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [porEstado, vencidas, nivel3] = await Promise.all([
		db.select({
			estado: gabineteCasos.estado,
			n: sql`count(*)`
		}).from(gabineteCasos).where(filtro).groupBy(gabineteCasos.estado),
		db.select({ caso: gabineteCasos }).from(gabineteCasos).where(and(filtro, ne(gabineteCasos.estado, "cerrado"), lt(gabineteCasos.proximaRevision, hoy))).orderBy(gabineteCasos.proximaRevision),
		db.select({ n: sql`count(*)` }).from(gabineteCasos).where(and(filtro, ne(gabineteCasos.estado, "cerrado"), eq(gabineteCasos.nivel, 3)))
	]);
	const conteo = {};
	for (const r of porEstado) conteo[r.estado] = Number(r.n);
	return {
		conteo,
		abiertos: Object.entries(conteo).filter(([e]) => e !== "cerrado").reduce((s, [, n]) => s + n, 0),
		vencidas: vencidas.map((v) => v.caso),
		nivel3: Number(nivel3[0]?.n ?? 0)
	};
}
/** Casos abiertos por alumno (para marcar en el tablero de alerta). */
async function casosAbiertosPorAlumno(alumnoIds, cursoId) {
	const res = /* @__PURE__ */ new Map();
	if (alumnoIds.length === 0) return res;
	const rows = await db.select({
		id: gabineteCasos.id,
		alumno: gabineteCasos.alumnoMoodleId
	}).from(gabineteCasos).where(and(eq(gabineteCasos.cursoMoodleId, cursoId), inArray(gabineteCasos.alumnoMoodleId, alumnoIds), ne(gabineteCasos.estado, "cerrado")));
	for (const r of rows) res.set(r.alumno, r.id);
	return res;
}
/** Inicio del ciclo lectivo (1 de marzo; antes de marzo, el del año anterior). */
function inicioCiclo(hoy = /* @__PURE__ */ new Date()) {
	const anio = hoy.getMonth() >= 2 ? hoy.getFullYear() : hoy.getFullYear() - 1;
	return new Date(anio, 2, 1);
}
var DIA = 1440 * 60 * 1e3;
var aFecha = (v) => v instanceof Date ? v : new Date(String(v));
/** Lectura social de las últimas votaciones por nominación del curso. */
async function lecturaSocial(cursoId, roster) {
	const ultimas = (await listarSesionesDelCurso(cursoId)).filter((s) => modoDe(s) === "nominacion").slice(-3);
	const lecturas = [];
	for (const s of ultimas) {
		const votos = await listarVotos(s.id);
		if (votos.length === 0) continue;
		const an = analizarRelacionesSociales(construirGrafo(votos, roster, "nominacion"));
		if (!an) continue;
		lecturas.push({
			acomp: new Set(an.paraAcompanar.map((p) => p.id)),
			metricas: new Map(an.metricas.map((m) => [m.id, {
				recibidas: m.recibidas,
				exposicion: m.exposicion,
				rechazos: m.rechazos
			}]))
		});
	}
	return lecturas;
}
async function alertaDelCurso(cursoId, roster, opciones) {
	const ids = roster.map((a) => a.id);
	if (ids.length === 0) return {
		filas: [],
		hayVotacion: false
	};
	const hoy = /* @__PURE__ */ new Date();
	const hace30 = /* @__PURE__ */ new Date(hoy.getTime() - 30 * DIA);
	const hace60 = /* @__PURE__ */ new Date(hoy.getTime() - 60 * DIA);
	const hace90 = (/* @__PURE__ */ new Date(hoy.getTime() - 90 * DIA)).toISOString().slice(0, 10);
	const ciclo = inicioCiclo(hoy);
	const [falRows, amoRows, obsRows, social, notas] = await Promise.all([
		db.select({
			alumno: faltasAlumnos.alumnoMoodleId,
			fecha: faltas.fecha,
			tipo: faltas.tipo
		}).from(faltasAlumnos).innerJoin(faltas, eq(faltasAlumnos.faltaId, faltas.id)).where(and(inArray(faltasAlumnos.alumnoMoodleId, ids), eq(faltas.cursoMoodleId, cursoId))),
		db.select({
			alumno: amonestaciones.alumnoMoodleId,
			fecha: amonestaciones.fecha,
			gravedad: amonestaciones.gravedad
		}).from(amonestaciones).where(and(inArray(amonestaciones.alumnoMoodleId, ids), eq(amonestaciones.cursoMoodleId, cursoId))),
		db.select({
			alumno: observaciones.alumnoMoodleId,
			fecha: observaciones.fecha,
			actitud: observaciones.actitud,
			participacion: observaciones.participacion,
			tarea: observaciones.tareaCompleta
		}).from(observaciones).where(and(inArray(observaciones.alumnoMoodleId, ids), eq(observaciones.cursoMoodleId, cursoId), isNull(observaciones.claseId))),
		lecturaSocial(cursoId, roster),
		opciones.conNotas ? obtenerNotasMoodle(cursoId, ids) : Promise.resolve(null)
	]);
	const prom = (xs) => xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 10) / 10 : null;
	const ultima = social[social.length - 1];
	const filas = roster.map((a) => {
		const f = falRows.filter((x) => x.alumno === a.id);
		const aus = f.filter((x) => x.tipo === "ausente");
		const am = amoRows.filter((x) => x.alumno === a.id && aFecha(x.fecha) >= hace60);
		const ob = obsRows.filter((x) => x.alumno === a.id && x.fecha >= hace90);
		const tareas = ob.map((x) => x.tarea).filter((t) => t != null);
		const m = ultima?.metricas.get(a.id);
		const vecesAcomp = social.slice(-3).filter((l) => l.acomp.has(a.id)).length;
		return evaluarAlumno({
			id: a.id,
			nombre: a.nombre,
			ausenciasRecientes: aus.filter((x) => aFecha(x.fecha) >= hace30).length,
			ausenciasCiclo: aus.filter((x) => aFecha(x.fecha) >= ciclo).length,
			retrasosRecientes: f.filter((x) => x.tipo === "retraso" && aFecha(x.fecha) >= hace30).length,
			amonestaciones: {
				leve: am.filter((x) => x.gravedad === "leve").length,
				mediana: am.filter((x) => x.gravedad === "mediana").length,
				grave: am.filter((x) => x.gravedad === "grave").length
			},
			actitud: prom(ob.map((x) => x.actitud).filter((n) => n != null)),
			participacion: prom(ob.map((x) => x.participacion).filter((n) => n != null)),
			tareasOk: tareas.length ? Math.round(tareas.filter(Boolean).length / tareas.length * 100) : null,
			nota: notas ? notas.get(a.id) ?? null : void 0,
			social: m ? {
				recibidas: m.recibidas,
				exposicion: m.exposicion,
				rechazos: m.rechazos,
				acompanar: ultima.acomp.has(a.id),
				sostenida: vecesAcomp >= 2
			} : null
		});
	});
	filas.sort((x, y) => y.puntos - x.puntos || x.nombre.localeCompare(y.nombre, "es"));
	return {
		filas,
		hayVotacion: social.length > 0
	};
}

export { UMBRALES as U, resumenTablero as a, agregarIntervencion as b, crearCaso as c, actualizarCaso as d, listarEquipoGabinete as e, alertaDelCurso as f, casoAbiertoDe as g, casosAbiertosPorAlumno as h, listarCasos as l, motivoDesdeAlerta as m, obtenerCaso as o, registrarDerivacion as r };
//# sourceMappingURL=gabinete-MVO8fPK3.js.map
