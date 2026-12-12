import { redirect } from '@sveltejs/kit';

//#region src/lib/server/institucional.ts
var alere = {
	alere: true,
	corto: "Alere",
	app: "Legajo Alere",
	sigla: "Alere",
	nombre: "Alere",
	nivel: "Campus de demostración",
	direccion: "",
	telefono: "",
	email: "",
	logo: "/alere/marca.webp",
	icono: "/alere/icono-192.png",
	manifiesto: "/alere/manifest.json",
	color: "#361f34",
	ejemploEmail: "docente@alere.example"
};
function identidadInstitucional() {
	return alere;
}
//#endregion
//#region src/routes/+layout.server.ts
var load = async ({ locals, url }) => {
	const isAuthRoute = url.pathname.startsWith("/auth");
	const isApiRoute = url.pathname.startsWith("/api");
	const isPublicRoute = /^\/(votar|autorizar|responder-agrupacion)\//.test(url.pathname);
	if (isApiRoute || isPublicRoute) return {
		usuario: null,
		institucion: identidadInstitucional()
	};
	if (!locals.usuario && !isAuthRoute) redirect(303, `/auth?redirect=${encodeURIComponent(url.pathname)}`);
	if (locals.usuario && isAuthRoute) redirect(303, "/");
	const u = locals.usuario;
	return {
		usuario: u ? {
			usuarioId: u.usuarioId,
			nombre: u.nombre,
			email: u.email,
			roles: u.roles
		} : null,
		institucion: identidadInstitucional()
	};
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 0;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-CtJnQC-e.js')).default;
const server_id = "src/routes/+layout.server.ts";
const imports = ["_app/immutable/nodes/0.BHVU2QrQ.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/vLEZtc83.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DgLRxTpn.js"];
const stylesheets = ["_app/immutable/assets/0.BP-cBZZp.css"];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=0-BW9Wgw8G.js.map
