import { R as head, V as escape_html } from './dev-CzbBizsw.js';
import './client-2wtRrNGh.js';
import './internal-CnPvNMgk.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/autorizar/[token]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		head("1x807wy", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Autorización de salida · ${escape_html(data.institucion.nombre)}</title>`);
			});
			$$renderer.push(`<meta name="robots" content="noindex,nofollow,noarchive"/> <meta name="referrer" content="no-referrer"/>`);
		});
		$$renderer.push(`<div class="min-h-screen bg-gray-50 px-4 py-8"><main class="max-w-lg mx-auto bg-white border rounded-xl overflow-hidden shadow-sm"><header class="bg-indigo-800 text-white px-5 py-4"><p class="text-sm">${escape_html(data.institucion.nombre)} · ${escape_html(data.institucion.nivel)}</p> <h1 class="text-xl font-semibold">Autorización de salida</h1></header> <div class="p-5 space-y-4 text-sm"><p class="rounded-lg bg-amber-50 p-3 text-amber-900">Esta es una demostración. Usá datos ficticios y evitá adjuntar documentos, firmas o fotos reales.</p> `);
		if (form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="font-semibold text-green-800">Documento recibido para revisión por la escuela.</p> <p>La entrega está cerrada. Consultá a preceptoría para confirmar la participación.</p>`);
		} else {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p>Abrí el enlace personal que te envió el colegio con JavaScript habilitado.</p>`);
		}
		$$renderer.push(`<!--]--></div></main></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-BvSPDOL-.js.map
