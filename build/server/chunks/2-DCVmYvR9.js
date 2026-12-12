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
const component = async () => component_cache ??= (await import('./_layout.svelte-Df1M_oz7.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.BviPRQ5I.js","_app/immutable/chunks/DR52V0NW.js","_app/immutable/chunks/K2a4UueI.js","_app/immutable/chunks/CZg8pWHr.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BBaqyQws.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-DCVmYvR9.js.map
