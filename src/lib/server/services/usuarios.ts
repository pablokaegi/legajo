// Gestión de cuentas (solo admin): alta con PIN inicial, roles, reset de PIN
// y activación. Los PIN se guardan con bcrypt; nunca se leen ni se loguean.

import { and, eq, inArray } from 'drizzle-orm';
import { db } from '../db/index.js';
import { usuarios, roles, sessions } from '../db/schema.js';
import type { RolNombre } from '../db/schema.js';
import { hashPin } from './auth.js';
import { alcanceCurso, idCursoDeAlcance } from './authz.js';

/** Roles que se administran desde la pantalla (el de familia va por vínculos). */
export const ROLES_GESTIONABLES: RolNombre[] = ['admin', 'directivo', 'preceptor', 'docente', 'gabinete'];

export const PIN_VALIDO = /^\d{6,8}$/;
export const EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
type RolConCursos = 'docente' | 'preceptor' | 'gabinete';

export async function listarUsuariosConRoles() {
  const [us, rs] = await Promise.all([
    db
      .select({ id: usuarios.id, nombre: usuarios.nombre, email: usuarios.email, activo: usuarios.activo })
      .from(usuarios)
      .orderBy(usuarios.nombre),
    db.select({ usuarioId: roles.usuarioId, rol: roles.rol, scope: roles.scope }).from(roles)
  ]);
  return us.map((u) => {
    const asignados = rs.filter((r) => r.usuarioId === u.id);
    const porRol = (rol: RolConCursos) => asignados
      .filter((r) => r.rol === rol)
      .map((r) => idCursoDeAlcance(r.scope))
      .filter((id): id is number => id !== null);
    return {
      ...u,
      roles: [...new Set(asignados.map((r) => r.rol as RolNombre))],
      cursosDocente: porRol('docente'),
      cursosPreceptor: porRol('preceptor'),
      cursosGabinete: porRol('gabinete'),
      gabineteInstitucional: asignados.some((r) => r.rol === 'gabinete') &&
        asignados.every((r) => r.rol !== 'gabinete' || r.scope === null),
      preceptorInstitucional: asignados.some((r) => r.rol === 'preceptor') &&
        asignados.every((r) => r.rol !== 'preceptor' || r.scope === null)
    };
  });
}

/** Reemplaza el alcance de un rol existente y conserva los otros roles de la cuenta. */
export async function actualizarCursosDeRol(
  usuarioId: number,
  rol: RolConCursos,
  ids: number[],
  institucional = false
): Promise<boolean> {
  // Una fila sin alcance equivale a toda la institución para preceptoría y gabinete.
  if (institucional ? (rol === 'docente' || ids.length > 0) : (!ids.length && rol !== 'docente')) return false;
  if (ids.some(id => !Number.isSafeInteger(id) || id < 1)) return false;
  return db.transaction(async (tx) => {
    const [usuario] = await tx.select({ id: usuarios.id }).from(usuarios)
      .where(eq(usuarios.id, usuarioId)).for('update');
    if (!usuario) return false;
    const condicion = and(eq(roles.usuarioId, usuarioId), eq(roles.rol, rol));
    const [actual] = await tx.select({ rol: roles.rol }).from(roles).where(condicion).limit(1);
    if (!actual) return false;
    await tx.delete(roles).where(condicion);
    const scopes = ids.length ? ids.map(alcanceCurso) : [null];
    await tx.insert(roles).values(scopes.map((scope) => ({ usuarioId, rol, scope })));
    return true;
  });
}

export async function crearUsuario(data: {
  nombre: string;
  email: string;
  pin: string;
  roles: RolNombre[];
}): Promise<number> {
  const pinHash = await hashPin(data.pin);
  return db.transaction(async tx => {
    const [res] = await tx.insert(usuarios).values({
      nombre: data.nombre, email: data.email.toLowerCase(), pinHash, activo: true
    });
    const id = Number(res.insertId);
    if (data.roles.length > 0) {
      await tx.insert(roles).values(data.roles.map((rol) => ({
        usuarioId: id, rol, scope: rol === 'preceptor' ? 'pendiente' : null
      })));
    }
    return id;
  });
}

/** Deja exactamente esos roles (de los gestionables); no toca otros roles. */
export async function actualizarRoles(usuarioId: number, nuevos: RolNombre[], altasConfirmadas: string[]) {
  return db.transaction(async tx => {
    const [usuario] = await tx.select({ id: usuarios.id }).from(usuarios)
      .where(eq(usuarios.id, usuarioId)).for('update');
    if (!usuario) return null;
    const actuales = await tx.select({ rol: roles.rol }).from(roles).where(eq(roles.usuarioId, usuarioId));
    const tiene = new Set(actuales.map(r => r.rol));
    const quitar = ROLES_GESTIONABLES.filter(r => tiene.has(r) && !nuevos.includes(r));
    const agregar = nuevos.filter(r => !tiene.has(r));
    if (agregar.some(r => !altasConfirmadas.includes(r))) return null;
    if (quitar.length > 0) {
      await tx.delete(roles).where(and(eq(roles.usuarioId, usuarioId), inArray(roles.rol, quitar)));
    }
    if (agregar.length > 0) {
      await tx.insert(roles).values(agregar.map(rol => ({
        usuarioId, rol, scope: rol === 'preceptor' ? 'pendiente' : null
      })));
    }
    return { quitar, agregar };
  });
}

export async function resetearPin(usuarioId: number, pin: string) {
  await db.update(usuarios).set({ pinHash: await hashPin(pin) }).where(eq(usuarios.id, usuarioId));
  // Cerrar las sesiones abiertas: el PIN viejo no debe seguir dando acceso.
  await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.usuarioId, usuarioId));
}

export async function cambiarActivo(usuarioId: number, activo: boolean) {
  await db.update(usuarios).set({ activo }).where(eq(usuarios.id, usuarioId));
  if (!activo) {
    await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.usuarioId, usuarioId));
  }
}
