import { W as ensure_array_like, S as attr, T as attr_class, U as stringify, V as escape_html } from './dev-CzbBizsw.js';
import { p as page } from './state-CtH2HOUr.js';
import { I as IconoLegajo } from './IconoLegajo-dnJsITSz.js';
import './client-BbVAI6Gp.js';
import './internal-DqDgbs2-.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/admin/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children } = $$props;
		const tabs = [
			{
				href: "/admin",
				label: "Resumen",
				icon: "trayectoria",
				exact: true
			},
			{
				href: "/admin/usuarios",
				label: "Usuarios",
				icon: "grupos"
			},
			{
				href: "/admin/status",
				label: "Moodle",
				icon: "enlace"
			},
			{
				href: "/admin/actividad",
				label: "Actividad",
				icon: "historial"
			},
			{
				href: "/admin/conectados",
				label: "Conectados",
				icon: "grupos"
			}
		];
		function isActive(t) {
			return t.exact ? page.url.pathname === t.href : page.url.pathname.startsWith(t.href);
		}
		$$renderer.push(`<div class="space-y-4"><div><h1 class="text-xl font-bold text-gray-900">Configuración</h1> <p class="text-xs text-gray-600">Administración del sistema — solo administradores</p></div> <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto"><nav class="flex flex-wrap"><!--[-->`);
		const each_array = ensure_array_like(tabs);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let tab = each_array[$$index];
			$$renderer.push(`<a${attr("href", tab.href)}${attr_class(`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${stringify(isActive(tab) ? "border-indigo-600 text-indigo-700 bg-indigo-50" : "border-transparent text-gray-600 hover:text-indigo-600 hover:bg-gray-50")}`)}>`);
			IconoLegajo($$renderer, {
				nombre: tab.icon,
				size: 17
			});
			$$renderer.push(`<!----> ${escape_html(tab.label)}</a>`);
		}
		$$renderer.push(`<!--]--></nav></div> `);
		children($$renderer);
		$$renderer.push(`<!----></div>`);
	});
}

export { _layout as default };
//# sourceMappingURL=_layout.svelte-DM9i6qm5.js.map
