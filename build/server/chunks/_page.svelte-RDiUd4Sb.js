import { R as head, V as escape_html } from './dev-A6DtAQtt.js';
import { F as FichaSalida } from './FichaSalida-BfhLBgkF.js';
import './client-AK5ncz2a.js';
import './internal-Ch8SqBBQ.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/institucional/salidas/nueva/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		head("1f6rd8z", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Nueva salida · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><a href="/institucional/salidas" class="text-indigo-700 text-sm">← Salidas y viajes</a> <h2 class="font-bold text-lg">Nueva salida educativa</h2> `);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-red-700" role="alert">${escape_html(form.error)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.cursos.length) {
			$$renderer.push("<!--[0-->");
			FichaSalida($$renderer, {
				hoy: data.hoy,
				cursos: data.cursos
			});
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="card">No hay cursos de Moodle disponibles para tu cuenta. Consultá a administración.</p>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-RDiUd4Sb.js.map
