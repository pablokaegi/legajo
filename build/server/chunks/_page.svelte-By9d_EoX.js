import { R as head, a9 as spread_props } from './dev-A6DtAQtt.js';
import { p as page } from './state-B1-DNxuA.js';
import { K as KioskoVotacion } from './KioskoVotacion-BKGNM3YZ.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/votar/[token]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		head("1fn55uf", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Votación individual</title>`);
			});
			$$renderer.push(`<meta name="referrer" content="strict-origin"/>`);
		});
		$$renderer.push(`<div class="min-h-screen bg-gray-50 px-4 py-6"><!---->`);
		KioskoVotacion($$renderer, spread_props([data, {
			action: page.url.pathname + page.url.search,
			form
		}]));
		$$renderer.push(`<!----></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-By9d_EoX.js.map
