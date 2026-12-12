import { c as ensure_array_like, a as attr, b as attr_class, s as stringify, e as escape_html } from './dev-IUCH0g-Y.js';
import { p as page } from './state-lpUHsG2_.js';
import { I as IconoLegajo } from './IconoLegajo-BkEBTEQo.js';
import './client-Cz2aVFn8.js';
import './internal-BcOqifJU.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/preceptor/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children, data } = $$props;
		const tabs = [
			{
				href: "/preceptor",
				label: "Inicio",
				icon: "inicio",
				exact: true
			},
			{
				href: "/preceptor/faltas",
				label: "Faltas",
				icon: "calendario"
			},
			{
				href: "/preceptor/amonestaciones",
				label: "Amonestaciones",
				icon: "aviso"
			},
			{
				href: "/preceptor/reincorporaciones",
				label: "Reincorporaciones",
				icon: "listo"
			},
			{
				href: "/preceptor/actas",
				label: "Actas",
				icon: "informe"
			}
		];
		function isActive(href, exact = false) {
			if (exact) return page.url.pathname === href;
			return page.url.pathname.startsWith(href);
		}
		$$renderer.push(`<div class="space-y-4"><div class="bg-white border border-gray-200 rounded-xl overflow-x-auto print:hidden"><nav class="flex flex-wrap"><!--[-->`);
		const each_array = ensure_array_like(tabs.filter((tab) => data.puedeReincorporar || tab.href !== "/preceptor/reincorporaciones"));
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let tab = each_array[$$index];
			$$renderer.push(`<a${attr("href", tab.href)}${attr_class(`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${stringify(isActive(tab.href, tab.exact) ? "border-indigo-600 text-indigo-700 bg-indigo-50" : "border-transparent text-gray-600 hover:text-indigo-600 hover:bg-gray-50")}`)}>`);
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
//# sourceMappingURL=_layout.svelte-DW6q_4dp.js.map
