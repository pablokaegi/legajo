import { d as db, x as faltas, m as faltasAlumnos, n as amonestaciones, F as reincorporaciones } from './db-BXRCDKqj.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { i as intervalo, p as paraFamilia } from './comunicacion-Bo1pW2XD.js';
import { f as fichaPreceptor } from './fichaPreceptor2-B-186-fq.js';
import { error } from '@sveltejs/kit';
import { eq, and, gte, lte, count, isNotNull } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import './gestionEscolar-Dw1PUwQK.js';

//#region src/routes/preceptor/familias/+page.server.ts
var load = async ({ locals, url }) => {
	const ficha = await fichaPreceptor(locals.usuario?.usuarioId, url);
	const hoy = hoyCordoba();
	const hasta = hoy.slice(0, 7);
	const mes = url.searchParams.get("mes") ?? hasta;
	const fechas = intervalo(mes, hoy);
	if (!fechas) error(400, "Revisá el mes del informe.");
	const { alumno, curso } = ficha;
	if (!curso || !alumno) return {
		ficha,
		mes,
		hasta,
		informe: null
	};
	const { inicio, fin } = fechas;
	const [dias, [total], aprobadas] = await Promise.all([
		db.select({
			fecha: faltas.fecha,
			tipo: faltas.tipo,
			estado: faltas.estado,
			visibilidad: faltas.visibilidad
		}).from(faltas).innerJoin(faltasAlumnos, eq(faltasAlumnos.faltaId, faltas.id)).where(and(eq(faltasAlumnos.alumnoMoodleId, alumno.id), eq(faltas.cursoMoodleId, curso.id), eq(faltas.estado, "confirmada"), eq(faltas.visibilidad, "publica"), gte(faltas.fecha, inicio), lte(faltas.fecha, fin))),
		db.select({ n: count() }).from(amonestaciones).where(and(eq(amonestaciones.cursoMoodleId, curso.id), eq(amonestaciones.alumnoMoodleId, alumno.id), gte(amonestaciones.fecha, inicio), lte(amonestaciones.fecha, fin))),
		db.selectDistinct({ fecha: reincorporaciones.fechaReincorporacion }).from(reincorporaciones).where(and(eq(reincorporaciones.cursoMoodleId, curso.id), eq(reincorporaciones.alumnoMoodleId, alumno.id), isNotNull(reincorporaciones.autorizadoPor), isNotNull(reincorporaciones.resolucion), gte(reincorporaciones.fechaReincorporacion, inicio), lte(reincorporaciones.fechaReincorporacion, fin))).orderBy(reincorporaciones.fechaReincorporacion)
	]);
	return {
		ficha,
		mes,
		hasta,
		informe: {
			...fechas,
			curso: curso.nombre,
			asistencia: paraFamilia(dias),
			amonestaciones: total.n,
			reincorporaciones: aprobadas.map((r) => r.fecha)
		}
	};
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 63;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-zza-54bv.js')).default;
const server_id = "src/routes/preceptor/familias/+page.server.ts";
const imports = ["_app/immutable/nodes/63.yHYGzDBp.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BXx41SBC.js","_app/immutable/chunks/6eUlIpnh.js","_app/immutable/chunks/CDAYguKP.js","_app/immutable/chunks/Cd-4fwRB.js","_app/immutable/chunks/Dsutv6_U.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css","_app/immutable/assets/comunicacion.WKvpKQ2Q.css","_app/immutable/assets/63.D5HFjS-e.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=63-DbpX9swz.js.map
