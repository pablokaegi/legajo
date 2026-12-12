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
const component = async () => component_cache ??= (await import('./_layout.svelte-Dke2sBkt.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.B6SBcqgE.js","_app/immutable/chunks/sCC-NIpw.js","_app/immutable/chunks/DiNRlzvo.js","_app/immutable/chunks/DdM7V-eI.js","_app/immutable/chunks/TtiosjUx.js","_app/immutable/chunks/Cci3weFM.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-CF__jAA9.js.map
