import { n as esStaff } from './authz-6uEsaCqQ.js';
import { J as obtenerSesion, K as puedeVerSesion, r as puedeGestionarSesion } from './agrupamientos-Bwbr8yw9.js';
import { redirect, error } from '@sveltejs/kit';

//#region src/lib/server/agrupamientos/acceso.ts
async function exigirStaff(usuario) {
	if (!usuario) throw redirect(303, "/auth");
	if (!await esStaff(usuario.usuarioId)) error(403, "Agrupamientos es una herramienta del equipo docente.");
	return usuario.usuarioId;
}
/**
* Carga la sesión del parámetro de ruta y verifica el permiso pedido:
* - 'ver': supervisión del curso o gestión de la distribución.
* - 'gestionar': preceptoría y docentes de la división en bancos.
*   En trabajos, docente responsable o administración.
* Los permisos de gabinete se verifican aparte en cada vista reservada.
*/
async function exigirSesion(usuario, idParam, nivel) {
	const usuarioId = await exigirStaff(usuario);
	const id = Number(idParam);
	if (!Number.isInteger(id) || id <= 0) error(400, "ID inválido");
	const sesion = await obtenerSesion(id);
	if (!sesion) error(404, "Sesión no encontrada");
	if (!(nivel === "ver" ? await puedeVerSesion(usuarioId, sesion) : await puedeGestionarSesion(usuarioId, sesion))) error(403, "No tenés acceso a esta sesión.");
	return {
		sesion,
		usuarioId
	};
}

export { exigirSesion as a, exigirStaff as e };
//# sourceMappingURL=acceso2-BXstviya.js.map
