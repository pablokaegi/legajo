import { p as private_env } from './shared-server-asDUS7ug.js';
import { m as moodle } from './client-BxqafRZe.js';
import { t as toMoodleErrorMessage } from './rest-qugARKMk.js';
import { b as listarAlumnosDeCurso } from './cursos2-Ce7kxeSr.js';
import { json } from '@sveltejs/kit';
import './db-CaFT6C-A.js';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import 'drizzle-orm';

//#region src/routes/api/moodle/status/+server.ts
var requeridas = [
	"core_webservice_get_site_info",
	"core_course_get_courses",
	"core_course_get_categories",
	"core_enrol_get_enrolled_users",
	"gradereport_user_get_grade_items",
	"core_user_get_users"
];
async function comprobarLectura() {
	if (private_env.LEGAJO_DEMO_ALOJADA !== "1" || private_env.MOODLE_AULA_HABILITADO !== "1") return null;
	const curso = Number(private_env.MOODLE_AULA_CURSO_ID);
	const tarea = Number(private_env.MOODLE_AULA_TAREA_ID);
	if (![curso, tarea].every((id) => Number.isSafeInteger(id) && id > 0)) return {
		activos: null,
		oral: false,
		mensaje: "Revisá el curso y la tarea configurados para la demo."
	};
	const alumnos = await listarAlumnosDeCurso(curso).catch(() => null);
	const activos = alumnos?.length ?? null;
	if (!alumnos?.length) return {
		activos,
		oral: false,
		mensaje: alumnos ? "Sin estudiantes activos para comprobar el informe." : "No se pudo consultar la matrícula. Revisá el acceso al curso."
	};
	const informe = await moodle.getGradeItems(curso, alumnos[0].id).catch(() => null);
	const oral = informe?.gradeitems.some((item) => item.itemtype === "mod" && item.itemmodule === "assign" && item.iteminstance === tarea && item.itemnumber === 0) ?? false;
	return {
		activos,
		oral,
		mensaje: oral ? "El oral está visible en el informe de un estudiante activo, incluso si todavía no tiene nota." : informe ? "Falta el oral en el informe. Revisá el ID de la tarea y el permiso mod/assign:view del rol de lectura." : "No se pudo leer el informe de notas. Revisá el servicio y los permisos de calificaciones."
	};
}
var GET = async ({ locals }) => {
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	if (!locals.usuario.roles.includes("admin")) return json({ error: "Acceso restringido a administradores" }, { status: 403 });
	try {
		const info = await moodle.getSiteInfo(true);
		const funciones = info.functions.map((f) => f.name).sort();
		return json({
			ok: true,
			sitename: info.sitename,
			siteurl: info.siteurl,
			moodleVersion: info.release,
			connectedAs: {
				userid: info.userid,
				username: info.username,
				fullname: `${info.firstname} ${info.lastname}`
			},
			funcionesHabilitadas: funciones,
			legajoFunctions: Object.fromEntries(requeridas.map((f) => [f, funciones.includes(f)])),
			lectura: await comprobarLectura()
		}, { headers: { "Cache-Control": "private, no-store" } });
	} catch (err) {
		return json({
			ok: false,
			error: toMoodleErrorMessage(err)
		}, { status: 503 });
	}
};

export { GET };
//# sourceMappingURL=_server.ts-UCoq7Nld.js.map
