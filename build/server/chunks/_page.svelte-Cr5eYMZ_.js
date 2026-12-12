import { R as head, W as ensure_array_like, S as attr, U as stringify, T as attr_class, V as escape_html, K as derived } from './dev-A6DtAQtt.js';

//#region src/routes/institucional/salidas/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busqueda = "";
		const estados = [
			["", "Todas"],
			["borrador", "Borrador"],
			["aprobado", "Aprobada"],
			["realizado", "Realizada"],
			["cancelado", "Cancelada"]
		];
		const lista = derived(() => data.lista.filter((s) => [
			s.titulo,
			s.destino,
			s.cursoNombre,
			s.responsableNombre
		].some((v) => v.toLowerCase().includes(busqueda.trim().toLowerCase()))));
		head("h0mxl1", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Salidas y viajes · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><div><a href="/preceptor" class="text-sm text-indigo-700 hover:underline">← Preceptoría</a> <h2 class="text-xl font-bold">Salidas y viajes</h2></div> <a href="/institucional/salidas/nueva" class="btn-primary">Nueva salida</a></div> <p class="text-sm text-gray-600">Elegí el curso de Moodle. Una vez aprobada la salida, prepará una solicitud por estudiante y revisá qué familias presentaron el documento.</p> <nav aria-label="Estado de la salida" class="flex flex-wrap gap-2"><!--[-->`);
		const each_array = ensure_array_like(estados);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [valor, nombre] = each_array[$$index];
			$$renderer.push(`<a${attr("href", `?estado=${stringify(valor)}`)}${attr("aria-current", data.estado === valor ? "page" : void 0)}${attr_class(`rounded-full px-3 py-2 text-sm ${stringify(data.estado === valor ? "bg-indigo-700 text-white" : "bg-white border")}`)}>${escape_html(nombre)}</a>`);
		}
		$$renderer.push(`<!--]--></nav> `);
		if (data.lista.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<input type="search" aria-label="Buscar en esta página"${attr("value", busqueda)} placeholder="Buscar por salida, curso o docente en esta página" class="form-input"/>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		const each_array_1 = ensure_array_like(lista());
		if (each_array_1.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let s = each_array_1[$$index_1];
				$$renderer.push(`<a${attr("href", `/institucional/salidas/${stringify(s.id)}`)} class="card block space-y-1"><div class="flex flex-wrap items-center justify-between gap-2"><strong>${escape_html(s.titulo)}</strong> <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800">${escape_html(estados.find(([valor]) => valor === s.estado)?.[1] ?? s.estado)}</span></div> <p class="text-sm">${escape_html(s.cursoNombre)} · ${escape_html(s.destino)} · ${escape_html(s.fecha.split("-").reverse().join("/"))}</p> <p class="text-xs text-gray-600">${escape_html(s.responsableNombre)}</p></a>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push(`<p class="card text-sm text-gray-600">${escape_html(data.lista.length ? "Sin resultados en esta página." : "Todavía no hay salidas con este filtro.")}</p>`);
		}
		$$renderer.push(`<!--]--> <div class="flex justify-between gap-2 text-sm text-indigo-700">`);
		if (data.page > 1) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", `?estado=${stringify(data.estado)}&page=${stringify(data.page - 1)}`)}>← Anterior</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.siguiente) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", `?estado=${stringify(data.estado)}&page=${stringify(data.page + 1)}`)}>Siguiente →</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Cr5eYMZ_.js.map
