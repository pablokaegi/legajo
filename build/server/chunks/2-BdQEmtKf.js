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
const component = async () => component_cache ??= (await import('./_layout.svelte-DM9i6qm5.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.yVb3fo0x.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/yU-2JOj7.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/B5-I6yrT.js","_app/immutable/chunks/BDgHy3ek.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-BdQEmtKf.js.map
