import { d as db, r as roles, v as vinculosFamilia } from './db-DA1orqoS.js';
import { eq, and } from 'drizzle-orm';

//#region src/lib/server/services/authz.ts
async function rolesDe(usuarioId) {
	return (await db.select({
		rol: roles.rol,
		scope: roles.scope
	}).from(roles).where(eq(roles.usuarioId, usuarioId))).filter((r) => !(r.rol === "preceptor" && r.scope === "pendiente")).map((r) => ({
		rol: r.rol,
		scope: r.scope
	}));
}
async function tieneRol(usuarioId, rol) {
	return (await rolesDe(usuarioId)).some((r) => r.rol === rol);
}
async function esAdmin(usuarioId) {
	return tieneRol(usuarioId, "admin");
}
async function esStaff(usuarioId) {
	return (await rolesDe(usuarioId)).some((r) => r.rol === "admin" || r.rol === "docente" || r.rol === "preceptor" || r.rol === "directivo" || r.rol === "gabinete");
}
async function esGabineteOAdmin(usuarioId) {
	return (await rolesDe(usuarioId)).some((r) => r.rol === "admin" || r.rol === "gabinete");
}
async function puedeVerEvidenciasDeGabinete(usuarioId, cursoId) {
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return false;
	return gabineteParaCurso(await rolesDe(usuarioId), cursoId);
}
function gabineteParaCurso(rs, cursoId) {
	const alcance = cursosGabinete(rs);
	return alcance === null || alcance.includes(cursoId);
}
function cursosGabinete(rs) {
	if (rs.some((r) => r.rol === "admin")) return null;
	const gabinete = rs.filter((r) => r.rol === "gabinete");
	if (!gabinete.length) return [];
	if (gabinete.every((r) => r.scope === null)) return null;
	return [...new Set(gabinete.map((r) => idCursoDeAlcance(r.scope)).filter((id) => id !== null))];
}
async function alcanceGabinete(usuarioId) {
	return cursosGabinete(await rolesDe(usuarioId));
}
async function puedeGestionarFichaApoyo(usuarioId, cursoId) {
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return false;
	const rs = await rolesDe(usuarioId);
	return gabineteParaCurso(rs, cursoId) || rs.some((r) => r.rol === "docente" && r.scope === alcanceCurso(cursoId));
}
async function esDirectivoOAdmin(usuarioId) {
	return (await rolesDe(usuarioId)).some((r) => r.rol === "admin" || r.rol === "directivo");
}
async function esPreceptorODirectivo(usuarioId) {
	return (await rolesDe(usuarioId)).some((r) => r.rol === "admin" || r.rol === "preceptor" || r.rol === "directivo");
}
async function puedeCrearObservacion(usuarioId) {
	return esStaff(usuarioId);
}
function alcanceCurso(cursoId) {
	return `curso:${cursoId}`;
}
function idCursoDeAlcance(scope) {
	if (!scope || !/^curso:[1-9]\d*$/.test(scope)) return null;
	const id = Number(scope.slice(6));
	return Number.isSafeInteger(id) ? id : null;
}
function preceptorInstitucional(rs) {
	const preceptoria = rs.filter((r) => r.rol === "preceptor");
	return preceptoria.length > 0 && preceptoria.every((r) => r.scope === null);
}
function cursosDeRoles(rs) {
	if (rs.some((r) => r.rol === "admin" || r.rol === "directivo")) return null;
	const gabinete = cursosGabinete(rs);
	if (gabinete === null) return null;
	if (preceptorInstitucional(rs)) return null;
	const ids = new Set(gabinete);
	for (const r of rs) {
		if (r.rol !== "docente" && r.rol !== "preceptor") continue;
		const id = idCursoDeAlcance(r.scope);
		if (id !== null) ids.add(id);
	}
	return [...ids];
}
async function puedeGestionarPreceptoriaCurso(usuarioId, cursoId) {
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return false;
	const ids = await alcancePreceptoria(usuarioId);
	return ids === null || ids.includes(cursoId);
}
async function alcancePreceptoria(usuarioId) {
	return cursosDeRoles((await rolesDe(usuarioId)).filter((r) => r.rol === "admin" || r.rol === "directivo" || r.rol === "preceptor"));
}
async function veTodasLasSesionesDeCurso(usuarioId, cursoId) {
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return false;
	const { cursosSupervisados } = await alcancesAgrupamientos(usuarioId);
	return cursosSupervisados === null || cursosSupervisados.includes(cursoId);
}
async function alcancesAgrupamientos(usuarioId) {
	const rs = await rolesDe(usuarioId);
	return {
		cursosPermitidos: cursosDeRoles(rs),
		cursosSupervisados: cursosDeRoles(rs.filter((r) => r.rol !== "docente"))
	};
}
/** null indica acceso institucional y [] indica que no tiene cursos asignados. */
async function alcanceCursos(usuarioId) {
	return cursosDeRoles(await rolesDe(usuarioId));
}
async function cursosVisiblesPara(usuarioId, cursos) {
	const alcance = await alcanceCursos(usuarioId);
	if (alcance === null) return cursos;
	const ids = new Set(alcance);
	return cursos.filter((c) => ids.has(c.id));
}
async function puedeVerCurso(usuarioId, cursoMoodleId) {
	if (!Number.isSafeInteger(cursoMoodleId) || cursoMoodleId <= 0) return false;
	const alcance = await alcanceCursos(usuarioId);
	return alcance === null || alcance.includes(cursoMoodleId);
}
function puedeEvaluarConRoles(rs, cursoMoodleId) {
	if (!Number.isSafeInteger(cursoMoodleId) || cursoMoodleId <= 0) return false;
	const scope = alcanceCurso(cursoMoodleId);
	return rs.some((r) => r.rol === "admin" || r.rol === "docente" && r.scope === scope);
}
async function puedeEvaluarCurso(usuarioId, cursoMoodleId) {
	return puedeEvaluarConRoles(await rolesDe(usuarioId), cursoMoodleId);
}
/** Para familia, las notas requieren vínculo verificado y pertenencia al curso en la ruta. */
async function puedeVerNotasCurso(usuarioId, cursoId, alumnoId) {
	if (!Number.isSafeInteger(cursoId) || cursoId <= 0) return false;
	const rs = await rolesDe(usuarioId);
	const alcance = cursosDeRoles(rs);
	if (alcance === null || alcance.includes(cursoId)) return true;
	if (!rs.some((r) => r.rol === "padre")) return false;
	const [vinculo] = await db.select({ padreId: vinculosFamilia.padreId }).from(vinculosFamilia).where(and(eq(vinculosFamilia.padreId, usuarioId), eq(vinculosFamilia.alumnoMoodleId, alumnoId), eq(vinculosFamilia.verificado, true))).limit(1);
	return !!vinculo;
}
async function puedeGestionarFaltas(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}
async function puedeVerFaltas(usuarioId) {
	return esStaff(usuarioId);
}
async function puedeGestionarAmonestaciones(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}
async function puedeVerAmonestaciones(usuarioId) {
	return esStaff(usuarioId);
}
async function puedeGestionarReincorporaciones(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}
async function puedeCrearActa(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}
async function puedeVerActas(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}
async function puedeEditarActa(usuarioId) {
	return esPreceptorODirectivo(usuarioId);
}

export { puedeVerAmonestaciones as A, puedeVerFaltas as B, puedeGestionarFaltas as C, puedeGestionarReincorporaciones as D, alcancePreceptoria as a, puedeGestionarFichaApoyo as b, cursosVisiblesPara as c, puedeVerEvidenciasDeGabinete as d, esPreceptorODirectivo as e, alcanceCurso as f, alcancesAgrupamientos as g, puedeVerCurso as h, idCursoDeAlcance as i, esAdmin as j, esDirectivoOAdmin as k, puedeVerNotasCurso as l, esStaff as m, esGabineteOAdmin as n, alcanceGabinete as o, puedeEvaluarCurso as p, alcanceCursos as q, rolesDe as r, puedeCrearObservacion as s, puedeEvaluarConRoles as t, puedeGestionarAmonestaciones as u, veTodasLasSesionesDeCurso as v, puedeGestionarPreceptoriaCurso as w, puedeVerActas as x, puedeCrearActa as y, puedeEditarActa as z };
//# sourceMappingURL=authz-BzGP6BN0.js.map
