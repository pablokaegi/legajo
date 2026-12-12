import { and, count, gt, isNull } from 'drizzle-orm';
import { exigirAdmin } from './acceso.server.js';
import { db } from '$lib/server/db/index.js';
import { usuarios, roles, sessions } from '$lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  exigirAdmin(locals.usuario, setHeaders);
  const [usuariosRows, rolesRows, [sesiones]] = await Promise.all([
    db.select({ id: usuarios.id, activo: usuarios.activo }).from(usuarios),
    db.selectDistinct({ rol: roles.rol, usuarioId: roles.usuarioId }).from(roles),
    db
      .select({ cantidad: count() })
      .from(sessions)
      .where(and(gt(sessions.expiresAt, new Date()), isNull(sessions.revokedAt)))
  ]);

  // Distribución de roles
  const porRol: Record<string, number> = {};
  for (const r of rolesRows) porRol[r.rol] = (porRol[r.rol] ?? 0) + 1;

  return {
    totalUsuarios: usuariosRows.length,
    usuariosActivos: usuariosRows.filter((u) => u.activo).length,
    sesionesActivas: sesiones.cantidad,
    porRol
  };
};
