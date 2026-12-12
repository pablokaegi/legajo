import { t as tokenValido, e as entregaPendiente, r as registrarEntrega } from './salidas2-C8amNj7r.js';
import { t as tipoDocumento, g as guardarDocumento, d as descartarDocumento } from './archivoSalida-CZKs5gaL.js';
import { fail } from '@sveltejs/kit';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import 'drizzle-orm';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import './gestionEscolar-Dw1PUwQK.js';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';
import 'node:fs/promises';

//#region src/routes/autorizar/[token]/+page.server.ts
var load = ({ params }) => ({ habilitado: params.token === "entrega" });
var invalido = () => fail(404, { error: "Enlace no disponible. Puede haber vencido o haberse utilizado. Consultá a preceptoría." });
var actions = {
	consultar: async ({ request, params }) => {
		if (params.token !== "entrega") return invalido();
		const token = (await request.formData().catch(() => null))?.get("clave");
		const a = await entregaPendiente(token);
		if (!a) return invalido();
		return { salida: {
			titulo: a.titulo,
			fecha: a.fecha,
			destino: a.destino
		} };
	},
	subir: async ({ request, params }) => {
		if (params.token !== "entrega") return invalido();
		const fd = await request.formData().catch(() => null);
		if (!fd) return fail(413, { error: "Revisá el tamaño del documento. Máximo 10 MB." });
		const token = fd.get("clave");
		if (!tokenValido(token)) return invalido();
		const a = await entregaPendiente(token);
		if (!a) return invalido();
		if (fd.get("confirmar") !== "1") return fail(400, { error: "Confirmá que verificaste el documento." });
		const archivo = fd.get("archivo");
		if (!archivo || typeof archivo === "string" || !archivo.size || archivo.size > 10 * 1024 * 1024) return fail(400, { error: "Elegí un archivo de hasta 10 MB." });
		const extension = archivo.name.split(".").pop()?.toLowerCase() ?? "";
		const buffer = Buffer.from(await archivo.arrayBuffer());
		if (!tipoDocumento(buffer, extension)) return fail(400, { error: "Usá un PDF o una foto JPG, PNG o WebP." });
		try {
			const ruta = await guardarDocumento(buffer, extension);
			if (!await registrarEntrega(a, token, ruta)) {
				await descartarDocumento(ruta);
				return invalido();
			}
			return { ok: true };
		} catch {
			return fail(500, { error: "No se pudo confirmar la recepción. Consultá a la escuela." });
		}
	}
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 24;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BvSPDOL-.js')).default;
const server_id = "src/routes/autorizar/[token]/+page.server.ts";
const imports = ["_app/immutable/nodes/24.uZPxTrgC.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/8J9KcsTM.js","_app/immutable/chunks/DBEUAbYY.js","_app/immutable/chunks/2bwYp3C0.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BhDQJmQO.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=24-B46Jp64u.js.map
