import { d as db, q as salidasAutorizaciones, t as salidas } from './db-BXRCDKqj.js';
import { a as alcancePreceptoria } from './authz-4BoVVYTN.js';
import { v as verificarAlumnosDelCurso, l as listarCursos, a as listarAlumnosDeCurso } from './cursos-Cl1U5tVE.js';
import { v as verificarVinculados, e as exigirGestion } from './gestionEscolar-Dw1PUwQK.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { error } from '@sveltejs/kit';
import { and, eq, isNull, gte, sql, inArray, desc } from 'drizzle-orm';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';

//#region src/lib/salidas.ts
function identificador(valor) {
	if (typeof valor !== "string" || !/^[1-9]\d{0,9}$/.test(valor)) return null;
	const id = Number(valor);
	return id <= 2147483647 ? id : null;
}
function puedeAbrirSalida(alcance, cursoId) {
	return alcance === null || cursoId !== null && alcance.includes(cursoId);
}
function fechaSalida(valor) {
	return valor instanceof Date ? valor.toISOString().slice(0, 10) : valor.slice(0, 10);
}
function admiteEntregas(salida, hoy) {
	return !!salida.cursoMoodleId && salida.estado === "aprobado" && fechaSalida(salida.fecha) >= hoy;
}
function cambioPermitido(desde, hacia) {
	return desde === "borrador" && ["aprobado", "cancelado"].includes(hacia) || desde === "aprobado" && ["realizado", "cancelado"].includes(hacia);
}
function tokenValido(valor) {
	return typeof valor === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(valor);
}
function avisoSalida(origen, token) {
	if (!tokenValido(token)) return "";
	const url = new URL("/autorizar/entrega", origen);
	url.hash = token;
	return "La escuela solicita la autorización firmada para una salida educativa. Este enlace es personal y acepta una única entrega. No lo reenvíes.\n" + url.href;
}

//#region src/lib/server/services/salidas.ts
var datosSalida = z.object({
	titulo: z.string().trim().min(1).max(200),
	fecha: z.string().date().refine((fecha) => fecha >= hoyCordoba()),
	destino: z.string().trim().min(1).max(300),
	responsableNombre: z.string().trim().min(1).max(200),
	descripcion: z.string().trim().max(3e3).transform((s) => s || null),
	costoEstimado: z.string().trim().max(50).transform((s) => s || null),
	notas: z.string().trim().max(2e3).transform((s) => s || null),
	cantidadAlumnos: z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1).max(500)])
});
async function alcanceGestion(usuarioId) {
	await exigirGestion(usuarioId);
	return alcancePreceptoria(usuarioId);
}
async function cursosDeSalidas(usuarioId) {
	const alcance = await alcanceGestion(usuarioId);
	return (await listarCursos().catch(() => error(503, "No se pudieron verificar los cursos en Moodle."))).filter((c) => puedeAbrirSalida(alcance, c.id)).map((c) => ({
		id: c.id,
		nombre: (c.displayname || c.fullname).trim().slice(0, 200)
	}));
}
var resumen = {
	id: salidas.id,
	titulo: salidas.titulo,
	estado: salidas.estado,
	fecha: salidas.fecha,
	destino: salidas.destino,
	cursoNombre: salidas.cursoNombre,
	responsableNombre: salidas.responsableNombre
};
async function listarSalidas(usuarioId, pagina, estado) {
	const alcance = await alcanceGestion(usuarioId);
	if (alcance?.length === 0) return [];
	return (await db.select(resumen).from(salidas).where(and(alcance ? inArray(salidas.cursoMoodleId, alcance) : void 0, estado ? eq(salidas.estado, estado) : void 0)).orderBy(desc(salidas.fecha), desc(salidas.id)).limit(31).offset((pagina - 1) * 30)).map((s) => ({
		...s,
		fecha: fechaSalida(s.fecha)
	}));
}
async function crearSalida(usuarioId, cursoId, campos) {
	const curso = (await cursosDeSalidas(usuarioId)).find((c) => c.id === cursoId);
	if (!curso) error(403, "Revisá el curso asignado a tu cuenta.");
	const [result] = await db.insert(salidas).values({
		...campos,
		cursoMoodleId: curso.id,
		cursoNombre: curso.nombre,
		estado: "borrador",
		createdBy: usuarioId,
		uploadToken: randomUUID()
	});
	return result.insertId;
}
async function salidaGestion(usuarioId, parametro) {
	const alcance = await alcanceGestion(usuarioId);
	const id = identificador(parametro);
	if (!id) error(404, "Salida no disponible.");
	const [salida] = await db.select({
		...resumen,
		cursoMoodleId: salidas.cursoMoodleId,
		cantidadAlumnos: salidas.cantidadAlumnos,
		costoEstimado: salidas.costoEstimado,
		descripcion: salidas.descripcion,
		notas: salidas.notas
	}).from(salidas).where(eq(salidas.id, id)).limit(1);
	if (!salida || !puedeAbrirSalida(alcance, salida.cursoMoodleId)) error(404, "Salida no disponible.");
	return {
		...salida,
		fecha: fechaSalida(salida.fecha)
	};
}
async function registroSalida(usuarioId, parametro) {
	const salida = await salidaGestion(usuarioId, parametro);
	const filas = await db.select({
		id: salidasAutorizaciones.id,
		alumno: salidasAutorizaciones.alumnoMoodleId,
		fecha: salidasAutorizaciones.documentoSubidoAt,
		archivo: salidasAutorizaciones.documentoPath
	}).from(salidasAutorizaciones).where(eq(salidasAutorizaciones.salidaId, salida.id));
	const curso = salida.cursoMoodleId;
	let alumnos;
	if (curso) {
		if (!(await cursosDeSalidas(usuarioId)).some((c) => c.id === curso)) error(404, "Curso no disponible.");
		alumnos = (await listarAlumnosDeCurso(curso).catch(() => error(503, "No se pudo verificar la matrícula en Moodle."))).map((a) => ({
			id: a.id,
			nombre: a.fullname
		}));
	} else alumnos = (await verificarVinculados(usuarioId, filas.map((a) => a.alumno))).map((a) => ({
		id: a.alumnoMoodleId,
		nombre: a.alumnoNombre
	}));
	const porAlumno = new Map(filas.map((a) => [a.alumno, a]));
	const autorizaciones = alumnos.flatMap((a) => {
		const f = porAlumno.get(a.id);
		if (!f) return [];
		return [{
			id: f.id,
			alumnoNombre: a.nombre,
			documentoSubidoAt: f.fecha,
			recibido: !!f.archivo,
			imagen: !!f.archivo && /\.(png|webp|jpe?g)$/i.test(f.archivo)
		}];
	});
	return {
		salida,
		autorizaciones,
		disponibles: alumnos.filter((a) => !porAlumno.has(a.id)),
		fueraDePadron: filas.length - autorizaciones.length,
		vigente: admiteEntregas(salida, hoyCordoba())
	};
}
async function agregarAutorizaciones(usuarioId, salida, ids) {
	const curso = salida.cursoMoodleId;
	if (!curso || !admiteEntregas(salida, hoyCordoba())) return false;
	const alumnos = await verificarVinculados(usuarioId, ids, curso);
	return db.transaction(async (tx) => {
		const [activa] = await tx.select({ id: salidas.id }).from(salidas).where(and(eq(salidas.id, salida.id), eq(salidas.cursoMoodleId, curso), eq(salidas.estado, "aprobado"), gte(salidas.fecha, hoyCordoba()))).for("update");
		if (!activa) return false;
		const existentes = new Set((await tx.select({ id: salidasAutorizaciones.alumnoMoodleId }).from(salidasAutorizaciones).where(eq(salidasAutorizaciones.salidaId, salida.id))).map((a) => a.id));
		const nuevos = alumnos.filter((a) => !existentes.has(a.alumnoMoodleId));
		if (nuevos.length) await tx.insert(salidasAutorizaciones).values(nuevos.map((a) => ({
			...a,
			salidaId: salida.id,
			uploadToken: randomUUID()
		})));
		return true;
	});
}
async function prepararEntrega(usuarioId, salida, id, renovar) {
	if (!salida.cursoMoodleId || !admiteEntregas(salida, hoyCordoba())) return null;
	const condicion = and(eq(salidasAutorizaciones.id, id), eq(salidasAutorizaciones.salidaId, salida.id), isNull(salidasAutorizaciones.documentoPath));
	const [a] = await db.select({
		alumno: salidasAutorizaciones.alumnoMoodleId,
		token: salidasAutorizaciones.uploadToken
	}).from(salidasAutorizaciones).where(condicion).limit(1);
	if (!a) return null;
	await verificarVinculados(usuarioId, [a.alumno], salida.cursoMoodleId);
	if (!renovar) return a.token;
	const token = randomUUID();
	const [result] = await db.update(salidasAutorizaciones).set({ uploadToken: token }).where(and(condicion, eq(salidasAutorizaciones.uploadToken, a.token)));
	return result.affectedRows === 1 ? token : null;
}
async function archivoAutorizado(usuarioId, parametro, aut) {
	const salida = await salidaGestion(usuarioId, parametro);
	const id = identificador(aut);
	if (!id) error(404, "Archivo no disponible.");
	const [a] = await db.select({
		alumno: salidasAutorizaciones.alumnoMoodleId,
		archivo: salidasAutorizaciones.documentoPath
	}).from(salidasAutorizaciones).where(and(eq(salidasAutorizaciones.id, id), eq(salidasAutorizaciones.salidaId, salida.id))).limit(1);
	if (!a?.archivo) error(404, "Archivo no disponible.");
	await verificarVinculados(usuarioId, [a.alumno], salida.cursoMoodleId ?? void 0);
	return a.archivo;
}
async function entregaPendiente(token) {
	if (!tokenValido(token)) return null;
	const [a] = await db.select({
		id: salidasAutorizaciones.id,
		alumno: salidasAutorizaciones.alumnoMoodleId,
		salida: salidas.id,
		curso: salidas.cursoMoodleId,
		titulo: salidas.titulo,
		destino: salidas.destino,
		fecha: salidas.fecha
	}).from(salidasAutorizaciones).innerJoin(salidas, eq(salidasAutorizaciones.salidaId, salidas.id)).where(and(eq(salidasAutorizaciones.uploadToken, token), isNull(salidasAutorizaciones.documentoPath), eq(salidas.estado, "aprobado"), gte(salidas.fecha, hoyCordoba()))).limit(1);
	if (!a?.curso) return null;
	if (!await verificarAlumnosDelCurso(a.curso, [a.alumno]).catch(() => null)) return null;
	return {
		id: a.id,
		salida: a.salida,
		curso: a.curso,
		fecha: fechaSalida(a.fecha),
		titulo: a.titulo,
		destino: a.destino
	};
}
async function registrarEntrega(a, token, ruta) {
	const [result] = await db.update(salidasAutorizaciones).set({
		documentoPath: ruta,
		documentoNombre: "Autorización",
		documentoSubidoAt: /* @__PURE__ */ new Date(),
		uploadToken: randomUUID()
	}).where(and(eq(salidasAutorizaciones.id, a.id), eq(salidasAutorizaciones.salidaId, a.salida), eq(salidasAutorizaciones.uploadToken, token), isNull(salidasAutorizaciones.documentoPath), sql`exists (select 1 from ${salidas} where ${salidas.id} = ${a.salida} and ${salidas.cursoMoodleId} = ${a.curso}
        and ${salidas.estado} = 'aprobado' and ${salidas.fecha} >= ${hoyCordoba()})`));
	return result.affectedRows === 1;
}

export { cursosDeSalidas as a, agregarAutorizaciones as b, crearSalida as c, datosSalida as d, entregaPendiente as e, cambioPermitido as f, registroSalida as g, archivoAutorizado as h, identificador as i, avisoSalida as j, listarSalidas as l, prepararEntrega as p, registrarEntrega as r, salidaGestion as s, tokenValido as t };
//# sourceMappingURL=salidas2-C8amNj7r.js.map
