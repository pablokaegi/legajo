import { d as db, x as faltas, n as faltasAlumnos, p as amonestaciones, H as reincorporaciones } from './db-DA1orqoS.js';
import { h as hoyCordoba } from './fecha-DpvwGxIW.js';
import { i as intervalo, p as paraFamilia } from './comunicacion-Bo1pW2XD.js';
import { f as fichaPreceptor } from './fichaPreceptor2-ImRqCuMD.js';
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
import './authz-BzGP6BN0.js';
import './cursos-DeIH_P4j.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DdwFPDMF.js';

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

const index = 65;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-ZZq8Vjv8.js')).default;
const server_id = "src/routes/preceptor/familias/+page.server.ts";
const imports = ["_app/immutable/nodes/65.3iI1EoHu.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/D-6V-ky1.js","_app/immutable/chunks/C025TP-5.js","_app/immutable/chunks/yU-2JOj7.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/7YWMaYVD.js"];
const stylesheets = ["_app/immutable/assets/CompartirFamilia.Ccas4k7r.css","_app/immutable/assets/comunicacion.WKvpKQ2Q.css","_app/immutable/assets/65.D5HFjS-e.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=65-Fl4RrneJ.js.map
