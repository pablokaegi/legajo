import { exigirAdmin } from '../acceso.server.js';
import { db } from '$lib/server/db/index.js';
import { syncLogs } from '$lib/server/db/schema.js';
import { desc } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

async function sincronizaciones() {
  const tipos: Record<string, string> = {
    site_info: 'Conexión al campus', get_courses: 'Cursos', get_categories: 'Categorías',
    enrolled_users: 'Matrícula activa', grade_items: 'Calificaciones', search_users: 'Búsqueda de cuentas'
  };
  const filas = await db
    .select({ tipo: syncLogs.tipo, status: syncLogs.status, createdAt: syncLogs.createdAt })
    .from(syncLogs)
    .orderBy(desc(syncLogs.createdAt))
    .limit(50);

  return filas.map(f => ({ tipo: tipos[f.tipo] ?? 'Consulta de Moodle', status: f.status === 'ok' ? 'ok' : 'error',
    createdAt: f.createdAt }));
}

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  exigirAdmin(locals.usuario, setHeaders);
  return { logs: await sincronizaciones() };
};
