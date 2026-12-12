import { d as db, u as usuarios, s as sessions, r as roles } from './db-BXRCDKqj.js';
import { f as alcanceCurso, i as idCursoDeAlcance } from './authz-4BoVVYTN.js';
import { l as listarCursos } from './cursos-Cl1U5tVE.js';
import { r as registrarAccion, i as ipDe } from './audit-Btly041T.js';
import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import { h as hashPin } from './auth-6iTUbIX9.js';
import { fail, redirect } from '@sveltejs/kit';
import { eq, and, inArray } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './rest-qugARKMk.js';
import 'bcryptjs';

//#region src/lib/server/services/usuarios.ts
/** Roles que se administran desde la pantalla (el de familia va por vínculos). */
var ROLES_GESTIONABLES = [
	"admin",
	"directivo",
	"preceptor",
	"docente",
	"gabinete"
];
var PIN_VALIDO = /^\d{6,8}$/;
var EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
async function listarUsuariosConRoles() {
	const [us, rs] = await Promise.all([db.select({
		id: usuarios.id,
		nombre: usuarios.nombre,
		email: usuarios.email,
		activo: usuarios.activo
	}).from(usuarios).orderBy(usuarios.nombre), db.select({
		usuarioId: roles.usuarioId,
		rol: roles.rol,
		scope: roles.scope
	}).from(roles)]);
	return us.map((u) => {
		const asignados = rs.filter((r) => r.usuarioId === u.id);
		const porRol = (rol) => asignados.filter((r) => r.rol === rol).map((r) => idCursoDeAlcance(r.scope)).filter((id) => id !== null);
		return {
			...u,
			roles: [...new Set(asignados.map((r) => r.rol))],
			cursosDocente: porRol("docente"),
			cursosPreceptor: porRol("preceptor"),
			cursosGabinete: porRol("gabinete"),
			gabineteInstitucional: asignados.some((r) => r.rol === "gabinete") && asignados.every((r) => r.rol !== "gabinete" || r.scope === null),
			preceptorInstitucional: asignados.some((r) => r.rol === "preceptor") && asignados.every((r) => r.rol !== "preceptor" || r.scope === null)
		};
	});
}
/** Reemplaza el alcance de un rol existente y conserva los otros roles de la cuenta. */
async function actualizarCursosDeRol(usuarioId, rol, ids, institucional = false) {
	if (institucional ? rol === "docente" || ids.length > 0 : !ids.length && rol !== "docente") return false;
	if (ids.some((id) => !Number.isSafeInteger(id) || id < 1)) return false;
	return db.transaction(async (tx) => {
		const [usuario] = await tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.id, usuarioId)).for("update");
		if (!usuario) return false;
		const condicion = and(eq(roles.usuarioId, usuarioId), eq(roles.rol, rol));
		const [actual] = await tx.select({ rol: roles.rol }).from(roles).where(condicion).limit(1);
		if (!actual) return false;
		await tx.delete(roles).where(condicion);
		const scopes = ids.length ? ids.map(alcanceCurso) : [null];
		await tx.insert(roles).values(scopes.map((scope) => ({
			usuarioId,
			rol,
			scope
		})));
		return true;
	});
}
async function crearUsuario(data) {
	const pinHash = await hashPin(data.pin);
	return db.transaction(async (tx) => {
		const [res] = await tx.insert(usuarios).values({
			nombre: data.nombre,
			email: data.email.toLowerCase(),
			pinHash,
			activo: true
		});
		const id = Number(res.insertId);
		if (data.roles.length > 0) await tx.insert(roles).values(data.roles.map((rol) => ({
			usuarioId: id,
			rol,
			scope: rol === "preceptor" ? "pendiente" : null
		})));
		return id;
	});
}
/** Deja exactamente esos roles (de los gestionables); no toca otros roles. */
async function actualizarRoles(usuarioId, nuevos, altasConfirmadas) {
	return db.transaction(async (tx) => {
		const [usuario] = await tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.id, usuarioId)).for("update");
		if (!usuario) return null;
		const actuales = await tx.select({ rol: roles.rol }).from(roles).where(eq(roles.usuarioId, usuarioId));
		const tiene = new Set(actuales.map((r) => r.rol));
		const quitar = ROLES_GESTIONABLES.filter((r) => tiene.has(r) && !nuevos.includes(r));
		const agregar = nuevos.filter((r) => !tiene.has(r));
		if (agregar.some((r) => !altasConfirmadas.includes(r))) return null;
		if (quitar.length > 0) await tx.delete(roles).where(and(eq(roles.usuarioId, usuarioId), inArray(roles.rol, quitar)));
		if (agregar.length > 0) await tx.insert(roles).values(agregar.map((rol) => ({
			usuarioId,
			rol,
			scope: rol === "preceptor" ? "pendiente" : null
		})));
		return {
			quitar,
			agregar
		};
	});
}
async function resetearPin(usuarioId, pin) {
	await db.update(usuarios).set({ pinHash: await hashPin(pin) }).where(eq(usuarios.id, usuarioId));
	await db.update(sessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(eq(sessions.usuarioId, usuarioId));
}
async function cambiarActivo(usuarioId, activo) {
	await db.update(usuarios).set({ activo }).where(eq(usuarios.id, usuarioId));
	if (!activo) await db.update(sessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where(eq(sessions.usuarioId, usuarioId));
}
//#endregion
//#region src/routes/admin/usuarios/+page.server.ts
function rolesDelForm(fd) {
	const pedidos = fd.getAll("rol").map(String);
	if (!pedidos.every((rol) => ROLES_GESTIONABLES.some((r) => r === rol))) return null;
	return ROLES_GESTIONABLES.filter((r) => pedidos.includes(r));
}
var load = async ({ locals, setHeaders }) => {
	const yoId = exigirAdmin(locals.usuario, setHeaders);
	const [usuarios, cursos] = await Promise.all([listarUsuariosConRoles(), listarCursos(true).catch(() => null)]);
	return {
		usuarios,
		cursos: cursos?.map((c) => ({
			id: c.id,
			nombre: c.displayname || c.fullname
		})) ?? null,
		rolesDisponibles: ROLES_GESTIONABLES,
		yoId
	};
};
var actions = {
	crear: async ({ request, locals }) => {
		const adminId = exigirAdmin(locals.usuario);
		const fd = await request.formData();
		const nombre = String(fd.get("nombre") ?? "").trim().slice(0, 100);
		const email = String(fd.get("email") ?? "").trim().toLowerCase();
		const pin = String(fd.get("pin") ?? "").trim();
		const roles = rolesDelForm(fd);
		if (!nombre) return fail(400, { error: "Falta el nombre." });
		if (email.length > 200 || !EMAIL_VALIDO.test(email)) return fail(400, { error: "Email inválido." });
		if (!PIN_VALIDO.test(pin)) return fail(400, { error: "El PIN tiene que tener entre 6 y 8 dígitos." });
		if (!roles?.length) return fail(400, { error: "Elegí al menos un rol válido." });
		if (roles.some((r) => !fd.getAll("altaConfirmada").includes(r))) return fail(400, { error: "Confirmá los permisos de la cuenta antes de crearla." });
		try {
			await registrarAccion({
				usuarioId: adminId,
				accion: "usuario.crear",
				tablaDestino: "usuarios",
				idDestino: await crearUsuario({
					nombre,
					email,
					pin,
					roles
				}),
				payload: { roles },
				ip: ipDe(request)
			});
		} catch (e) {
			if ((e?.code ?? e?.cause?.code) === "ER_DUP_ENTRY") return fail(400, { error: "Ya existe una cuenta con ese email." });
			return fail(500, { error: "No se pudo completar el alta. Revisá la lista de usuarios antes de volver a intentarlo." });
		}
		return { ok: `Cuenta creada para ${email}.` };
	},
	roles: async ({ request, locals }) => {
		const adminId = exigirAdmin(locals.usuario);
		const fd = await request.formData();
		const usuarioId = Number(fd.get("usuarioId"));
		if (!Number.isInteger(usuarioId) || usuarioId <= 0) return fail(400, { error: "Usuario inválido." });
		const roles = rolesDelForm(fd);
		if (!roles) return fail(400, { error: "Hay un rol inválido." });
		if (usuarioId === adminId && !roles.includes("admin")) return fail(400, { error: "No podés quitarte a vos mismo el rol de admin." });
		if (fd.get("confirmar") !== "roles") return fail(400, { error: "Confirmá los cambios de roles." });
		const cambios = await actualizarRoles(usuarioId, roles, fd.getAll("altaConfirmada").map(String));
		if (!cambios) return fail(409, { error: "La cuenta o sus permisos cambiaron. Recargá antes de confirmar." });
		await registrarAccion({
			usuarioId: adminId,
			accion: "usuario.roles",
			tablaDestino: "usuarios",
			idDestino: usuarioId,
			payload: cambios,
			ip: ipDe(request)
		});
		return { ok: "Roles actualizados." };
	},
	cursos: async ({ request, locals }) => {
		const adminId = exigirAdmin(locals.usuario);
		const fd = await request.formData();
		const usuarioId = Number(fd.get("usuarioId"));
		const rol = fd.get("rol");
		if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) return fail(400, { error: "Usuario inválido." });
		if (rol !== "docente" && rol !== "preceptor" && rol !== "gabinete") return fail(400, { error: "Rol inválido." });
		const institucional = fd.get("institucional") === "1";
		const ids = [...new Set(fd.getAll("curso").map(Number))];
		if (institucional && (rol === "docente" || ids.length || fd.get("confirmar") !== "institucional")) return fail(400, { error: "El acceso institucional requiere confirmación y no admite cursos individuales." });
		if (rol !== "docente" && !institucional && ids.length === 0) return fail(400, { error: "Elegí algún curso o indicá expresamente acceso institucional." });
		if (!institucional && fd.get("confirmar") !== "cursos") return fail(400, { error: "Confirmá el alcance de los cursos." });
		if (ids.length) {
			const cursos = await listarCursos(true).catch(() => null);
			if (cursos === null) return fail(503, { error: "No se pudo verificar los cursos en Moodle." });
			const disponibles = new Set(cursos.map((c) => c.id));
			if (ids.some((id) => !disponibles.has(id))) return fail(400, { error: "Hay cursos inválidos." });
		}
		if (!await actualizarCursosDeRol(usuarioId, rol, ids, institucional)) return fail(400, { error: "La cuenta debe tener ese rol." });
		await registrarAccion({
			usuarioId: adminId,
			accion: "usuario.cursos",
			tablaDestino: "usuarios",
			idDestino: usuarioId,
			payload: {
				rol,
				cursos: ids,
				institucional
			},
			ip: ipDe(request)
		});
		return { ok: "Alcance actualizado." };
	},
	pin: async ({ request, locals }) => {
		const adminId = exigirAdmin(locals.usuario);
		const fd = await request.formData();
		const usuarioId = Number(fd.get("usuarioId"));
		const pin = String(fd.get("pin") ?? "").trim();
		if (!Number.isInteger(usuarioId) || usuarioId <= 0) return fail(400, { error: "Usuario inválido." });
		if (!PIN_VALIDO.test(pin)) return fail(400, { error: "El PIN tiene que tener entre 6 y 8 dígitos." });
		await resetearPin(usuarioId, pin);
		await registrarAccion({
			usuarioId: adminId,
			accion: "usuario.reset_pin",
			tablaDestino: "usuarios",
			idDestino: usuarioId,
			ip: ipDe(request)
		});
		if (usuarioId === adminId) throw redirect(303, "/auth");
		return { ok: "PIN actualizado. Las sesiones abiertas de esa cuenta se cerraron." };
	},
	activo: async ({ request, locals }) => {
		const adminId = exigirAdmin(locals.usuario);
		const fd = await request.formData();
		const usuarioId = Number(fd.get("usuarioId"));
		const estado = fd.get("activo");
		if (estado !== "1" && estado !== "0") return fail(400, { error: "Estado inválido." });
		const activo = estado === "1";
		if (!Number.isInteger(usuarioId) || usuarioId <= 0) return fail(400, { error: "Usuario inválido." });
		if (usuarioId === adminId && !activo) return fail(400, { error: "No podés desactivar tu propia cuenta." });
		await cambiarActivo(usuarioId, activo);
		await registrarAccion({
			usuarioId: adminId,
			accion: activo ? "usuario.activar" : "usuario.desactivar",
			tablaDestino: "usuarios",
			idDestino: usuarioId,
			ip: ipDe(request)
		});
		return { ok: activo ? "Cuenta activada." : "Cuenta desactivada y sesiones cerradas." };
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 13;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CM4nYx7Y.js')).default;
const server_id = "src/routes/admin/usuarios/+page.server.ts";
const imports = ["_app/immutable/nodes/13.DJGbkRK2.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CsWSBjqb.js","_app/immutable/chunks/DmnmnQyr.js","_app/immutable/chunks/CQ3siwhp.js","_app/immutable/chunks/BuuOoG6i.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=13-BFxU6kzL.js.map
