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
const component = async () => component_cache ??= (await import('./_layout.svelte-DTcJAYIM.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.D3qsH1U_.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/vLEZtc83.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/DgLRxTpn.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-B6j_lBpg.js.map
