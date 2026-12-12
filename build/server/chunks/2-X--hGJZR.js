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
const component = async () => component_cache ??= (await import('./_layout.svelte-CiZZHqWw.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.OTgOQrK5.js","_app/immutable/chunks/nL315AT-.js","_app/immutable/chunks/DECOeDXd.js","_app/immutable/chunks/Rkv-d8qz.js","_app/immutable/chunks/BUFHfKnN.js","_app/immutable/chunks/BigfC6Gg.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-X--hGJZR.js.map
