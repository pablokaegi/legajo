import { r as registrarAccion } from './audit-6T1vqLZK.js';
import { e as exigirGabinete, a as ambitoCasos } from './acceso-D3Qfoalm.js';
import { n as normalizarPeriodo, a as estadisticasACsv, e as estadisticasGabinete } from './gabineteEstadisticas-Ded-G6Tj.js';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-BzGP6BN0.js';
import 'drizzle-orm';
import './cursos-DeIH_P4j.js';
import './rest-qugARKMk.js';
import '@sveltejs/kit';
import './categorias-pYssDZGU.js';
import './guia-D318rbxm.js';

//#region src/routes/gabinete/estadisticas/csv/+server.ts
var GET = async ({ locals, url }) => {
	const usuarioId = await exigirGabinete(locals.usuario);
	const periodo = normalizarPeriodo(url.searchParams.get("desde"), url.searchParams.get("hasta"));
	const csv = estadisticasACsv(await estadisticasGabinete(periodo, await ambitoCasos(usuarioId)));
	await registrarAccion({
		usuarioId,
		accion: "gabinete.estadisticas.csv",
		payload: periodo
	});
	return new Response(csv, { headers: {
		"Content-Type": "text/csv; charset=utf-8",
		"Content-Disposition": `attachment; filename="gabinete_${periodo.desde}_${periodo.hasta}.csv"`,
		"Cache-Control": "no-store"
	} });
};

export { GET };
//# sourceMappingURL=_server.ts-KXpQJoSC.js.map
