import { d as db, x as faltas, n as faltasAlumnos, p as amonestaciones, J as reincorporaciones } from './db-BSJL7aQ6.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { i as intervalo, p as paraFamilia } from './comunicacion-Bo1pW2XD.js';
import { f as fichaPreceptor } from './fichaPreceptor2-DsolJ6_1.js';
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
import './authz-CTy3XIoy.js';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DQCdIyIy.js';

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

const index = 66;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BqntTs8u.js')).default;
const server_id = "src/routes/preceptor/familias/+page.server.ts";
const imports = ["_app/immutable/nodes/66.Dr6Mf8FN.js","_app/immutable/chunks/DJ4zp14s.js","_app/immutable/chunks/CZO3rGyw.js","_app/immutable/chunks/TvwV3ad2.js","_app/immutable/chunks/3nKs_Zin.js","_app/immutable/chunks/B1Gdl-Bs.js","_app/immutable/chunks/ZNZ-GfV8.js","_app/immutable/chunks/BGUkwtTI.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css","_app/immutable/assets/comunicacion.WKvpKQ2Q.css","_app/immutable/assets/66.D5HFjS-e.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=66-CYt-hBki.js.map
