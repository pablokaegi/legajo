import { d as db, b as agrupamientoGrupos, c as agrupamientoEncuestas, e as agrupamientoSesiones } from './db-CYp_uZir.js';
import { d as puedeVerEvidenciasDeGabinete } from './authz-6uEsaCqQ.js';
import { b as listarVotos, r as puedeGestionarSesion } from './agrupamientos-Bwbr8yw9.js';
import { l as leerGrupos, h as finalizado, i as participantes, j as detalleReservado, k as evaluacionAdulta, m as nuevaEncuesta, n as nombresVisibles, p as padronActivo } from './seguimiento-v40Kli2y.js';
import { a as exigirSesion } from './acceso2-BXstviya.js';
import { m as matriculaComprobada } from './perfilAlumnos-Ctjsk3rF.js';
import { error, fail } from '@sveltejs/kit';
import { sql, and, eq, or, lt, desc, isNotNull, isNull } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './cursos-B4HrIwrX.js';
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import 'node:crypto';
import 'zod';

//#region src/routes/agrupamientos/[id]/seguimiento/+page.server.ts
async function acceso({ locals, params }) {
	const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, "ver");
	const [reservado, gestion] = await Promise.all([puedeVerEvidenciasDeGabinete(usuarioId, sesion.cursoMoodleId), puedeGestionarSesion(usuarioId, sesion)]);
	if (!reservado && !gestion) error(403, "No tenés permiso para hacer el seguimiento de esta agrupación.");
	return {
		sesion,
		reservado,
		padron: nombresVisibles(padronActivo(sesion, await matriculaComprobada(sesion.cursoMoodleId)))
	};
}
var vigente = sql`(${agrupamientoEncuestas.tokenHash} IS NOT NULL AND ${agrupamientoEncuestas.venceAt} > CURRENT_TIMESTAMP)`;
var load = async (event) => {
	const { sesion, reservado, padron } = await acceso(event);
	event.setHeaders({ "cache-control": "private, no-store" });
	const { id, cursoMoodleId, grupoId, titulo, tipo, fecha, hasta, cursoNombre, criterio, modoVoto } = sesion;
	const [oficial] = grupoId ? await db.select({
		grupos: agrupamientoGrupos.gruposJson,
		evaluado: sql`(${agrupamientoGrupos.evaluacion} IS NOT NULL)`
	}).from(agrupamientoGrupos).where(and(eq(agrupamientoGrupos.sesionId, id), eq(agrupamientoGrupos.id, grupoId))) : [];
	const grupos = oficial ? leerGrupos(oficial.grupos) : null;
	if (grupoId && !grupos) error(409, "No se pudo verificar el grupo oficial.");
	const estados = grupoId ? await db.select({
		alumnoMoodleId: agrupamientoEncuestas.alumnoMoodleId,
		respondidoAt: agrupamientoEncuestas.respondidoAt,
		vigente
	}).from(agrupamientoEncuestas).where(eq(agrupamientoEncuestas.grupoId, grupoId)) : [];
	const comunes = {
		id,
		grupoId,
		titulo,
		tipo,
		fecha,
		hasta,
		cursoNombre,
		filas: participantes(grupos ?? [], padron, estados.map((f) => ({
			alumnoMoodleId: f.alumnoMoodleId,
			respondio: !!f.respondidoAt,
			vigente: Number(f.vigente) === 1
		}))),
		evaluado: !!Number(oficial?.evaluado),
		fin: finalizado(sesion)
	};
	if (!reservado) return {
		...comunes,
		privado: null
	};
	const [votos, historia, devoluciones, adulto] = await Promise.all([
		listarVotos(id),
		db.select({
			titulo: agrupamientoSesiones.titulo,
			fecha: agrupamientoSesiones.fecha,
			tipo: agrupamientoSesiones.tipo,
			gruposJson: agrupamientoGrupos.gruposJson
		}).from(agrupamientoSesiones).innerJoin(agrupamientoGrupos, and(eq(agrupamientoSesiones.grupoId, agrupamientoGrupos.id), eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id))).where(and(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId), eq(agrupamientoSesiones.estado, "cerrada"), or(lt(agrupamientoSesiones.fecha, fecha), and(eq(agrupamientoSesiones.fecha, fecha), lt(agrupamientoSesiones.id, id))))).orderBy(desc(agrupamientoSesiones.fecha), desc(agrupamientoSesiones.id)),
		grupoId ? db.select({
			alumnoMoodleId: agrupamientoEncuestas.alumnoMoodleId,
			respuesta: agrupamientoEncuestas.respuesta,
			comentario: agrupamientoEncuestas.comentario
		}).from(agrupamientoEncuestas).where(and(eq(agrupamientoEncuestas.grupoId, grupoId), isNotNull(agrupamientoEncuestas.respondidoAt))) : [],
		grupoId ? db.select({
			evaluacion: agrupamientoGrupos.evaluacion,
			nota: agrupamientoGrupos.evaluacionNota
		}).from(agrupamientoGrupos).where(and(eq(agrupamientoGrupos.sesionId, id), eq(agrupamientoGrupos.id, grupoId))) : []
	]);
	return {
		...comunes,
		privado: {
			criterio,
			modoVoto,
			padron,
			adulto: adulto[0] ?? null,
			detalle: detalleReservado(padron, votos, historia, devoluciones)
		}
	};
};
var desactualizado = () => fail(409, { error: "La agrupación o la encuesta cambió. Actualizá la página antes de continuar." });
async function gestionar(event, accion) {
	const { sesion, reservado, padron } = await acceso(event);
	const fd = await event.request.formData();
	const grupoId = sesion.grupoId;
	if (!grupoId || String(grupoId) !== fd.get("grupoId") || !finalizado(sesion)) return desactualizado();
	const alumno = Number(fd.get("alumno"));
	if (accion !== "evaluar" && !padron.some((a) => a.id === alumno)) return fail(400, { error: "Matrícula no disponible." });
	const evaluacion = evaluacionAdulta.safeParse({
		evaluacion: fd.get("evaluacion"),
		nota: fd.get("nota") ?? ""
	});
	if (accion === "evaluar" && !evaluacion.success) return fail(400, { error: "Elegí una valoración y usá hasta 1000 caracteres." });
	try {
		return await db.transaction(async (tx) => {
			const [actual] = await tx.select({
				grupoId: agrupamientoSesiones.grupoId,
				estado: agrupamientoSesiones.estado,
				hasta: agrupamientoSesiones.hasta,
				finalizado: agrupamientoSesiones.finalizado,
				grupos: agrupamientoGrupos.gruposJson,
				padronJson: agrupamientoSesiones.padronJson,
				divisionId: agrupamientoSesiones.divisionId,
				evaluado: sql`(${agrupamientoGrupos.evaluacion} IS NOT NULL)`
			}).from(agrupamientoSesiones).innerJoin(agrupamientoGrupos, and(eq(agrupamientoGrupos.id, agrupamientoSesiones.grupoId), eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id))).where(and(eq(agrupamientoSesiones.id, sesion.id), eq(agrupamientoSesiones.cursoMoodleId, sesion.cursoMoodleId), eq(agrupamientoSesiones.createdBy, sesion.createdBy), eq(agrupamientoGrupos.id, grupoId))).for("update");
			if (!actual || !finalizado(actual) || actual.padronJson !== sesion.padronJson || actual.divisionId !== sesion.divisionId) return desactualizado();
			const ids = leerGrupos(actual.grupos)?.flat();
			if (!ids || !padron.some((a) => ids.includes(a.id))) return desactualizado();
			if (accion === "evaluar") {
				if (!evaluacion.success || !reservado && Number(actual.evaluado)) return desactualizado();
				await tx.update(agrupamientoGrupos).set({
					evaluacion: evaluacion.data.evaluacion,
					evaluacionNota: evaluacion.data.nota,
					evaluadoAt: /* @__PURE__ */ new Date()
				}).where(and(eq(agrupamientoGrupos.id, grupoId), eq(agrupamientoGrupos.sesionId, sesion.id)));
				return { mensaje: "Valoración del equipo guardada." };
			}
			if (!ids.includes(alumno)) return desactualizado();
			const destino = and(eq(agrupamientoEncuestas.grupoId, grupoId), eq(agrupamientoEncuestas.alumnoMoodleId, alumno));
			const [previa] = await tx.select({
				respondidoAt: agrupamientoEncuestas.respondidoAt,
				vigente
			}).from(agrupamientoEncuestas).where(destino).for("update");
			if (previa?.respondidoAt) return desactualizado();
			const libre = and(destino, isNull(agrupamientoEncuestas.respondidoAt), isNull(agrupamientoEncuestas.respuesta));
			if (accion === "revocar") {
				if (!Number(previa?.vigente)) return desactualizado();
				await tx.update(agrupamientoEncuestas).set({ tokenHash: null }).where(libre);
				return { mensaje: "Enlace desactivado." };
			}
			if (Number(previa?.vigente) && fd.get("renovar") !== "si") return desactualizado();
			const { clave, tokenHash } = nuevaEncuesta();
			const valores = {
				tokenHash,
				venceAt: sql`DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 7 DAY)`
			};
			if (previa) {
				const [cambio] = await tx.update(agrupamientoEncuestas).set(valores).where(libre);
				if (!cambio.affectedRows) return desactualizado();
			} else await tx.insert(agrupamientoEncuestas).values({
				...valores,
				grupoId,
				alumnoMoodleId: alumno
			});
			return {
				clave,
				alumno
			};
		});
	} catch {
		return fail(503, { error: "No se pudo confirmar la operación. Actualizá la página." });
	}
}
var actions = {
	generar: (event) => gestionar(event, "generar"),
	revocar: (event) => gestionar(event, "revocar"),
	evaluar: (event) => gestionar(event, "evaluar")
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 20;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D9pgB5fp.js')).default;
const server_id = "src/routes/agrupamientos/[id]/seguimiento/+page.server.ts";
const imports = ["_app/immutable/nodes/20.DxWdk2gR.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/CMwJObkf.js","_app/immutable/chunks/BKzCcunU.js","_app/immutable/chunks/TtiosjUx.js"];
const stylesheets = ["_app/immutable/assets/20.CEE3DeoE.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=20-D-gV6CcS.js.map
