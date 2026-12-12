import { e as escape_html } from './dev-IUCH0g-Y.js';
import { p as page } from './state-lpUHsG2_.js';
import './client-Cz2aVFn8.js';
import './internal-BcOqifJU.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region node_modules/@sveltejs/kit/src/runtime/components/svelte-5/error.svelte
function Error($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<h1>${escape_html(page.status)}</h1> <p>${escape_html(page.error?.message)}</p>`);
	});
}

export { Error as default };
//# sourceMappingURL=error.svelte-BhjDW2Zd.js.map
