import { d as db, e as agrupamientoGrupos, b as agrupamientoSesiones, f as agrupamientoEncuestas } from './db-EpmJEgiT.js';
import { v as verificarAlumnosDelCurso } from './cursos-BLTRB02r.js';
import { w as hashEncuesta, x as respuesta, p as padronActivo, h as finalizado, l as leerGrupos } from './seguimiento-v40Kli2y.js';
import { fail } from '@sveltejs/kit';
import { eq, and, isNull, sql } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import './fecha2-C5R1YQ7I.js';
import 'zod';
import 'node:crypto';

//#region src/routes/responder-agrupacion/[token]/+page.server.ts
var load = ({ params }) => ({ habilitado: params.token === "encuesta" });
var noDisponible = () => fail(404, { error: "Este enlace ya no está disponible. Pedí ayuda a la escuela." });
var pendiente = (hash) => and(eq(agrupamientoEncuestas.tokenHash, hash), isNull(agrupamientoEncuestas.respondidoAt), isNull(agrupamientoEncuestas.respuesta), sql`${agrupamientoEncuestas.venceAt} > CURRENT_TIMESTAMP`);
var datos = {
	id: agrupamientoEncuestas.id,
	alumno: agrupamientoEncuestas.alumnoMoodleId,
	grupoId: agrupamientoEncuestas.grupoId,
	curso: agrupamientoSesiones.cursoMoodleId,
	sesion: agrupamientoSesiones,
	grupos: agrupamientoGrupos.gruposJson
};
var autorizada = (r) => r && finalizado(r.sesion) && leerGrupos(r.grupos)?.flat().includes(r.alumno);
var actions = { default: async ({ request, params }) => {
	if (params.token !== "encuesta") return noDisponible();
	const fd = await request.formData().catch(() => null);
	const hash = hashEncuesta(fd?.get("clave"));
	if (!hash || !fd) return noDisponible();
	const envio = respuesta.safeParse({
		respuesta: fd.get("respuesta"),
		comentario: fd.get("comentario") ?? ""
	});
	if (!envio.success) return fail(400, { error: "Elegí una opción y usá hasta 500 caracteres en el comentario." });
	try {
		const [ref] = await db.select(datos).from(agrupamientoEncuestas).innerJoin(agrupamientoGrupos, eq(agrupamientoGrupos.id, agrupamientoEncuestas.grupoId)).innerJoin(agrupamientoSesiones, and(eq(agrupamientoSesiones.id, agrupamientoGrupos.sesionId), eq(agrupamientoSesiones.grupoId, agrupamientoGrupos.id))).where(pendiente(hash)).limit(1);
		if (!autorizada(ref)) return noDisponible();
		const vigente = await verificarAlumnosDelCurso(ref.curso, [ref.alumno]);
		if (!vigente) return noDisponible();
		const alumno = vigente.alumnos.map((a) => ({
			id: a.alumnoMoodleId,
			fullname: a.alumnoNombre
		}));
		if (!padronActivo(ref.sesion, alumno).length) return noDisponible();
		return await db.transaction(async (tx) => {
			const [actual] = await tx.select(datos).from(agrupamientoEncuestas).innerJoin(agrupamientoGrupos, eq(agrupamientoGrupos.id, agrupamientoEncuestas.grupoId)).innerJoin(agrupamientoSesiones, and(eq(agrupamientoSesiones.id, agrupamientoGrupos.sesionId), eq(agrupamientoSesiones.grupoId, agrupamientoGrupos.id))).where(and(pendiente(hash), eq(agrupamientoEncuestas.id, ref.id), eq(agrupamientoEncuestas.grupoId, ref.grupoId), eq(agrupamientoEncuestas.alumnoMoodleId, ref.alumno), eq(agrupamientoSesiones.cursoMoodleId, ref.curso))).for("update");
			if (!autorizada(actual) || !padronActivo(actual.sesion, alumno).length) return false;
			const [resultado] = await tx.update(agrupamientoEncuestas).set({
				...envio.data,
				tokenHash: null,
				respondidoAt: /* @__PURE__ */ new Date()
			}).where(and(eq(agrupamientoEncuestas.id, ref.id), pendiente(hash)));
			return resultado.affectedRows === 1;
		}) ? { ok: true } : noDisponible();
	} catch {
		return fail(503, { error: "No se pudo confirmar el envío. Volvé a intentar en unos minutos." });
	}
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 74;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C2g5PlWl.js')).default;
const server_id = "src/routes/responder-agrupacion/[token]/+page.server.ts";
const imports = ["_app/immutable/nodes/74.DDQi8m7_.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=74-Dw1qfyTu.js.map
