import { R as head, W as ensure_array_like, V as escape_html, S as attr } from './dev-CzbBizsw.js';

//#region src/routes/admin/actividad/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const fecha = new Intl.DateTimeFormat("es-AR", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Argentina/Cordoba",
			hour12: false
		});
		head("g626u4", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Actividad reciente · Configuración</title>`);
			});
		});
		$$renderer.push(`<section class="card space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-lg font-semibold text-gray-900">Actividad reciente</h2> <a class="text-sm font-medium text-indigo-700 underline" href="/admin/status">Ver actividad de Moodle</a></div> <p class="text-sm text-gray-600">Últimas 60 acciones registradas en Legajo, en horario de Córdoba. El detalle de cada intervención queda en su módulo.</p> `);
		if (data.eventos.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<ol class="divide-y divide-gray-100"><!--[-->`);
			const each_array = ensure_array_like(data.eventos);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let evento = each_array[$$index];
				$$renderer.push(`<li class="flex flex-wrap items-center justify-between gap-2 py-3"><div><p class="text-sm font-semibold text-indigo-800">${escape_html(evento.titulo)}</p> <p class="text-sm text-gray-600">${escape_html(evento.autor)}</p></div> <time class="text-xs text-gray-600"${attr("datetime", new Date(evento.fecha).toISOString())}>${escape_html(fecha.format(new Date(evento.fecha)))}</time></li>`);
			}
			$$renderer.push(`<!--]--></ol>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="text-sm text-gray-600">Todavía no hay acciones registradas.</p>`);
		}
		$$renderer.push(`<!--]--></section>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-IYZTZmjf.js.map
