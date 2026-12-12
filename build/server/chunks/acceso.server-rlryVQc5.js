import { redirect, error } from '@sveltejs/kit';

//#region src/routes/admin/acceso.server.ts
function exigirAdmin(usuario, setHeaders) {
	if (!usuario) redirect(303, "/auth");
	if (!usuario.roles.includes("admin")) error(403, "Esta sección es solo para administradores del sistema.");
	setHeaders?.({ "cache-control": "private, no-store" });
	return usuario.usuarioId;
}

export { exigirAdmin as e };
//# sourceMappingURL=acceso.server-rlryVQc5.js.map
