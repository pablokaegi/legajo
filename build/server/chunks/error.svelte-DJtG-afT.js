import { V as escape_html } from './dev-A6DtAQtt.js';
import { p as page } from './state-DuXw_b83.js';
import './client-AK5ncz2a.js';
import './internal-Ch8SqBBQ.js';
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
//# sourceMappingURL=error.svelte-DJtG-afT.js.map
