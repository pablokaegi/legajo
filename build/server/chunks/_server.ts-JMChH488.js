import { h as archivoAutorizado } from './salidas2-D9mxuXOL.js';
import { l as leerDocumento, t as tipoDocumento } from './archivoSalida-CZKs5gaL.js';
import { error } from '@sveltejs/kit';
import './db-BSJL7aQ6.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-CTy3XIoy.js';
import 'drizzle-orm';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DQCdIyIy.js';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';
import 'node:fs/promises';

//#region src/routes/institucional/salidas/[id]/archivo/[aut]/+server.ts
var GET = async ({ params, locals, url }) => {
	if (!locals.usuario) error(401, "Iniciá sesión en Legajo.");
	const archivo = await leerDocumento(await archivoAutorizado(locals.usuario.usuarioId, params.id, params.aut));
	if (!archivo) error(404, "Archivo no disponible.");
	const mime = tipoDocumento(archivo.contenido, archivo.extension);
	if (!mime) error(415, "Revisá el formato de este documento.");
	const disposicion = mime.startsWith("image/") && !url.searchParams.has("descargar") ? "inline" : "attachment";
	return new Response(new Uint8Array(archivo.contenido), { headers: {
		"Content-Type": mime,
		"Content-Disposition": disposicion + "; filename=\"autorizacion." + archivo.extension + "\"",
		"Content-Security-Policy": "default-src 'none'; sandbox",
		"Cross-Origin-Resource-Policy": "same-origin",
		"Cache-Control": "private, no-store"
	} });
};

export { GET };
//# sourceMappingURL=_server.ts-JMChH488.js.map
