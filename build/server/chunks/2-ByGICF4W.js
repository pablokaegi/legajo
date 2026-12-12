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
const component = async () => component_cache ??= (await import('./_layout.svelte-eYqHJshw.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.DD7Q6tNJ.js","_app/immutable/chunks/BzTStWHu.js","_app/immutable/chunks/CDAYguKP.js","_app/immutable/chunks/Cd-4fwRB.js","_app/immutable/chunks/BuuOoG6i.js","_app/immutable/chunks/BA48ASiT.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-ByGICF4W.js.map
