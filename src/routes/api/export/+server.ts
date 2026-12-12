import { json } from '@sveltejs/kit';
import { obtenerHistorialFiltrado } from '$lib/server/services/observaciones.js';
import { generarPDF, generarXLS } from '$lib/server/services/export.js';
import type { RequestHandler } from './$types';

// Solo archivos para uso interno. Nunca convertir una búsqueda parcial de
// nombres en un mensaje familiar, ni poner contenido privado en una URL.
export const GET: RequestHandler = async ({ url, locals, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  if (!locals.usuario) return json({ error: 'No autorizado' }, { status: 401 });

  const formato = url.searchParams.get('formato') ?? 'pdf';
  if (formato !== 'pdf' && formato !== 'xls') {
    return json({ error: 'Para compartir por WhatsApp o correo, prepará un informe individual en Historial.' }, { status: 400 });
  }
  const { observaciones } = await obtenerHistorialFiltrado({
    usuarioId: locals.usuario.usuarioId,
    alumno: url.searchParams.get('alumno')?.trim() || undefined,
    curso: url.searchParams.get('curso')?.trim() || undefined,
    limit: 500
  });
  if (!observaciones.length) {
    return json({ error: 'No hay observaciones para exportar con los filtros seleccionados.' }, { status: 404 });
  }

  const pdf = formato === 'pdf';
  const buffer = pdf
    ? await generarPDF(observaciones, 'Observaciones de clase · Uso interno')
    : generarXLS(observaciones);
  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="observaciones-internas.' + (pdf ? 'pdf' : 'xlsx') + '"'
    }
  });
};
