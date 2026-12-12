import { e as exigirAdmin } from './acceso.server-rlryVQc5.js';
import '@sveltejs/kit';

//#region src/routes/admin/+layout.server.ts
var load = async ({ locals }) => {
	exigirAdmin(locals.usuario);
	return {};
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 2;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-B28b4k76.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.Dpu33CDX.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/Dcl6kRTK.js","_app/immutable/chunks/D6lnu0tG.js","_app/immutable/chunks/BUFHfKnN.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2--MzA8X3J.js.map
