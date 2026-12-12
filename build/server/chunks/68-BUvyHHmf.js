import { d as db, p as amonestaciones, K as firmasLibro, u as usuarios } from './db-BSJL7aQ6.js';
import { i as idValido, c as comprobarAsiento, f as fichaPreceptor } from './fichaPreceptor2-DsolJ6_1.js';
import { redirect, error, fail } from '@sveltejs/kit';
import { and, eq, desc, inArray } from 'drizzle-orm';
import { createHash } from 'node:crypto';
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
import './gestionEscolar-DQCdIyIy.js';

//#region src/lib/server/services/constancia.ts
var partes = [
	"personal",
	"estudiante",
	"responsable"
];
function huellaAsiento(a) {
	return createHash("sha256").update(JSON.stringify([
		"libro.v1",
		a.id,
		a.cursoMoodleId,
		a.alumnoMoodleId,
		a.fecha,
		a.preceptorId,
		a.motivo,
		a.gravedad,
		a.accionesSugeridas
	])).digest("hex");
}
function validarFirma(datos, actual, existentes) {
	const parte = String(datos.get("parte"));
	const folio = String(datos.get("folio") ?? "").trim();
	if (!partes.some((p) => p === parte) || datos.get("conforme") !== "si") return { error: "Elegí la firma y confirmá la constancia." };
	if (datos.get("huella") !== actual || existentes.some((f) => f.huella !== actual)) return { error: "Cambió el asiento. Revisalo con Dirección antes de continuar." };
	if (existentes.some((f) => f.parte === parte)) return { error: "La firma ya está registrada." };
	if (parte !== "personal") {
		if (!existentes.some((f) => f.parte === "personal")) return { error: "Primero debe firmar el personal." };
		if (!/^[\p{L}0-9 .\-/#]{1,60}$/u.test(folio) || !/[0-9]/.test(folio)) return { error: "Indicá tomo o folio con su número. Evitá nombres, documentos y teléfonos." };
	}
	return {
		parte,
		folio: parte === "personal" ? null : folio
	};
}
//#endregion
//#region src/routes/preceptor/libro/+page.server.ts
var enFicha = (curso, alumno) => and(eq(amonestaciones.cursoMoodleId, curso), eq(amonestaciones.alumnoMoodleId, alumno));
var fechaHora = new Intl.DateTimeFormat("es-AR", {
	timeZone: "America/Argentina/Cordoba",
	dateStyle: "short",
	timeStyle: "short"
});
var load = async ({ locals, url }) => {
	const ficha = await fichaPreceptor(locals.usuario?.usuarioId, url);
	const { alumno, curso } = ficha;
	const asiento = url.searchParams.get("asiento");
	const unico = asiento !== null ? idValido(asiento) : null;
	const lista = alumno && curso ? await db.select().from(amonestaciones).where(and(enFicha(curso.id, alumno.id), unico ? eq(amonestaciones.id, unico) : void 0)).orderBy(desc(amonestaciones.fecha), desc(amonestaciones.id)) : [];
	if (unico && !lista.length) error(404, "Asiento no disponible en esta ficha.");
	const firmas = lista.length ? await db.select({
		asiento: firmasLibro.amonestacionId,
		parte: firmasLibro.parte,
		folio: firmasLibro.folio,
		fecha: firmasLibro.creado,
		agente: usuarios.nombre,
		huella: firmasLibro.huella
	}).from(firmasLibro).innerJoin(usuarios, eq(usuarios.id, firmasLibro.registradoPor)).where(inArray(firmasLibro.amonestacionId, lista.map((a) => a.id))) : [];
	return {
		ficha,
		registros: lista.map((a) => {
			const huella = huellaAsiento(a);
			const constancias = firmas.filter((f) => f.asiento === a.id);
			return {
				id: a.id,
				fecha: a.fecha,
				motivo: a.motivo,
				gravedad: a.gravedad,
				acciones: a.accionesSugeridas,
				huella,
				cambio: constancias.some((f) => f.huella !== huella),
				firmas: constancias.map((f) => ({
					parte: f.parte,
					folio: f.folio,
					agente: f.agente,
					fecha: fechaHora.format(f.fecha)
				}))
			};
		}),
		unico,
		registrado: url.searchParams.get("registrado") === "1" && unico && firmas.length > 0
	};
};
var actions = { firmar: async ({ locals, url, request }) => {
	const usuario = locals.usuario;
	if (!usuario) redirect(303, "/auth");
	const curso = idValido(url.searchParams.get("curso"));
	const alumno = idValido(url.searchParams.get("alumno"));
	const id = idValido(url.searchParams.get("asiento"));
	await comprobarAsiento(usuario.usuarioId, curso, alumno);
	const datos = await request.formData();
	const problema = await db.transaction(async (tx) => {
		const [registro] = await tx.select().from(amonestaciones).where(and(eq(amonestaciones.id, id), enFicha(curso, alumno))).for("update");
		if (!registro) error(404, "Revisá el curso y el asiento.");
		const previas = await tx.select({
			parte: firmasLibro.parte,
			huella: firmasLibro.huella
		}).from(firmasLibro).where(eq(firmasLibro.amonestacionId, id)).for("update");
		const huella = huellaAsiento(registro);
		const firma = validarFirma(datos, huella, previas);
		if (firma.error) return firma.error;
		await tx.insert(firmasLibro).values({
			amonestacionId: id,
			parte: firma.parte,
			registradoPor: usuario.usuarioId,
			folio: firma.folio,
			huella
		});
		return null;
	});
	if (problema) return fail(400, { error: problema });
	redirect(303, "/preceptor/libro?curso=" + curso + "&alumno=" + alumno + "&asiento=" + id + "&registrado=1");
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 68;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BxnSeebA.js')).default;
const server_id = "src/routes/preceptor/libro/+page.server.ts";
const imports = ["_app/immutable/nodes/68.DlkvRQCB.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/Bk2v9b4k.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/Bwz-TwaC.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/3nKs_Zin.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/BGUkwtTI.js"];
const stylesheets = ["_app/immutable/assets/comunicacion.WKvpKQ2Q.css","_app/immutable/assets/68.C5oqLzkR.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=68-BUvyHHmf.js.map
