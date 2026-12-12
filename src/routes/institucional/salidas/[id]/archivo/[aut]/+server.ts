import { error } from '@sveltejs/kit';
import { archivoAutorizado } from '$lib/server/services/salidas.js';
import { leerDocumento } from '$lib/server/services/documentoSalida.js';
import { tipoDocumento } from '$lib/archivoSalida.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals, url }) => {
  if (!locals.usuario) error(401, 'Iniciá sesión en Legajo.');
  const ruta = await archivoAutorizado(locals.usuario.usuarioId, params.id, params.aut);
  const archivo = await leerDocumento(ruta);
  if (!archivo) error(404, 'Archivo no disponible.');
  const mime = tipoDocumento(archivo.contenido, archivo.extension);
  if (!mime) error(415, 'Revisá el formato de este documento.');
  const disposicion = mime.startsWith('image/') && !url.searchParams.has('descargar') ? 'inline' : 'attachment';
  return new Response(new Uint8Array(archivo.contenido), {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': disposicion + '; filename="autorizacion.' + archivo.extension + '"',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Cache-Control': 'private, no-store'
    }
  });
};
