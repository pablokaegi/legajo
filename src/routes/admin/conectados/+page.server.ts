import { desc, eq } from 'drizzle-orm';
import { exigirAdmin } from '../acceso.server.js';
import { db } from '$lib/server/db/index.js';
import { sessions, usuarios } from '$lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

function dispositivo(ua: string | null) {
  if (!ua) return 'Desconocido';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Otro';
}

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  exigirAdmin(locals.usuario, setHeaders);
  const rows = await db
    .select({
      createdAt: sessions.createdAt,
      expiresAt: sessions.expiresAt,
      revokedAt: sessions.revokedAt,
      userAgent: sessions.userAgent,
      nombre: usuarios.nombre,
      email: usuarios.email
    })
    .from(sessions)
    .innerJoin(usuarios, eq(usuarios.id, sessions.usuarioId))
    .orderBy(desc(sessions.createdAt))
    .limit(60);

  const ahora = Date.now();
  const conexiones = rows.map((r) => ({
    createdAt: r.createdAt,
    dispositivo: dispositivo(r.userAgent),
    nombre: r.nombre,
    email: r.email,
    activa: !r.revokedAt && new Date(r.expiresAt).getTime() > ahora
  }));

  return { conexiones };
};
