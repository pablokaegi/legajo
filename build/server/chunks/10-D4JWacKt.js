import { d as db, l as logsAcciones, u as usuarios } from './db-Bk76sgpo.js';
import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import { eq, desc } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import './shared-server-asDUS7ug.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import '@sveltejs/kit';

//#region src/routes/admin/actividad/+page.server.ts
var acciones = new Map([
	["usuario.crear", "Creación de cuenta"],
	["usuario.roles", "Cambio de roles"],
	["usuario.activar", "Activación de cuenta"],
	["usuario.desactivar", "Desactivación de cuenta"],
	["usuario.reset_pin", "Cambio de PIN"],
	["usuario.cursos", "Asignación de cursos"],
	["aula_oral_guardar", "Registro del oral"],
	["aula_libro_publicar", "Publicación de Libro en Moodle"],
	["ficha_apoyo_crear", "Creación de ficha de apoyos"],
	["ficha_apoyo_editar", "Revisión de ficha de apoyos"],
	["crear_acta", "Creación de acta"],
	["editar_acta", "Edición de acta"],
	["crear_falta", "Registro de falta"],
	["crear_amonestacion", "Registro de amonestación"],
	["crear_reincorporacion", "Registro de reincorporación"],
	["gabinete.derivar", "Derivación a gabinete"],
	["gabinete.caso.abrir", "Apertura de caso"],
	["gabinete.caso.actualizar", "Actualización de caso"],
	["gabinete.estadisticas.csv", "Exportación de estadísticas"],
	["gabinete.informe.caso", "Informe de caso"],
	["gabinete.informe.institucional", "Informe institucional"],
	["gabinete.intervencion", "Intervención de gabinete"]
]);
var load = async ({ locals, setHeaders }) => {
	exigirAdmin(locals.usuario, setHeaders);
	return { eventos: (await db.select({
		autor: usuarios.nombre,
		fecha: logsAcciones.createdAt,
		accion: logsAcciones.accion
	}).from(logsAcciones).leftJoin(usuarios, eq(logsAcciones.usuarioId, usuarios.id)).orderBy(desc(logsAcciones.id)).limit(60)).map((fila) => ({
		autor: fila.autor ?? "Sistema",
		fecha: fila.fecha,
		titulo: acciones.get(fila.accion) ?? "Operación registrada"
	})) };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 10;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-CvnG_1HS.js')).default;
const server_id = "src/routes/admin/actividad/+page.server.ts";
const imports = ["_app/immutable/nodes/10.5jJyyvWd.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=10-D4JWacKt.js.map
