import { h as head, e as escape_html } from './dev-CsaMOlNk.js';
import { K as KioskoVotacion } from './KioskoVotacion-lyLgJpoM.js';
import './state-w2nzvxee.js';
import './client2-BZ2meSYj.js';
import './internal-DnL42ygC.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/votar/[token]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		head("1fn55uf", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Votación — ${escape_html(data.sesion.titulo)}</title>`);
			});
		});
		$$renderer.push(`<div class="min-h-screen bg-gray-50 py-6 px-4">`);
		KioskoVotacion($$renderer, {
			titulo: data.sesion.titulo,
			cursoNombre: data.sesion.cursoNombre,
			roster: data.roster,
			yaVotaron: data.yaVotaron,
			asignaciones: data.asignaciones,
			modo: data.modo,
			maxElecciones: data.sesion.cantidadEvaluar,
			permiteBloqueo: data.sesion.permiteBloqueo,
			cerrada: data.sesion.estado === "cerrada",
			action: "",
			form
		});
		$$renderer.push(`<!----></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Bey8K5p7.js.map
