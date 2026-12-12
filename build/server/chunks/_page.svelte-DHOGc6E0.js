import { R as head, T as attr_class, U as stringify, W as ensure_array_like, S as attr, V as escape_html, K as derived } from './dev-A6DtAQtt.js';
import { P as PestanasGrupos } from './PestanasGrupos-DRV-W28h.js';

//#region src/routes/agrupamientos/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busqueda = "";
		let filtro = derived(() => data.tipo);
		const nombres = {
			bancos: "Bancos",
			trabajo: "Trabajo",
			legado: "Histórico"
		};
		const criterio = {
			afinidad: "Votación",
			azar: "Sorteo",
			desempeno: "Desempeño"
		};
		const fecha = (d) => d.split("-").reverse().join("/");
		let filas = derived(() => data.lista.filter((s) => (!filtro() || filtro() === s.tipo) && (s.titulo + " " + s.cursoNombre).toLowerCase().includes(busqueda.trim().toLowerCase())));
		function estado(s) {
			if (s.finalizado && !s.grupoId) return "Cancelada";
			if (s.hasta && s.hasta < data.hoy && !s.grupoId) return "Plazo vencido";
			if (s.estado === "abierta") return "Votación abierta";
			if (!s.grupoId) return "Cerrada";
			if (s.finalizado || s.hasta && s.hasta < data.hoy) return "Finalizada";
			return s.fecha > data.hoy ? "Programada" : "Vigente";
		}
		head("1kurvkk", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Agrupamientos · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><h1 class="text-2xl font-bold text-gray-900">Agrupamientos</h1> `);
		if (data.trabajo) {
			$$renderer.push("<!--[0-->");
			PestanasGrupos($$renderer, { scrum: false });
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.bancos || data.trabajo) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class(`grid gap-3 ${stringify(data.bancos && data.trabajo ? "sm:grid-cols-2" : "")}`)}>`);
			if (data.bancos) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a href="/agrupamientos/nueva?tipo=bancos" class="rounded-2xl bg-indigo-800 p-5 text-white hover:bg-indigo-900"><span class="text-xs font-bold uppercase tracking-wider text-indigo-200">Por curso · Preceptoría y docentes</span> <span class="mt-2 block text-lg font-bold">Distribuir bancos →</span> <span class="mt-1 block text-sm text-indigo-100">Parejas por votación y plano con fecha de inicio y fin.</span></a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.trabajo) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a href="/agrupamientos/nueva?tipo=trabajo" class="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 hover:bg-indigo-100"><span class="text-xs font-bold uppercase tracking-wider text-indigo-700">Por materia · Docentes</span> <span class="mt-2 block text-lg font-bold text-indigo-950">Armar equipos de trabajo →</span> <span class="mt-1 block text-sm text-indigo-900">Elegí el tamaño y agrupá por votación, azar o desempeño.</span></a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-1"><!--[-->`);
		const each_array = ensure_array_like([["", "Todo"], ...Object.entries(nombres)]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [k, label] = each_array[$$index];
			$$renderer.push(`<button${attr_class(`rounded-lg px-3 py-2 text-sm font-medium ${stringify(filtro() === k ? "bg-indigo-700 text-white" : "border bg-white text-gray-700")}`)}${attr("aria-pressed", filtro() === k)}>${escape_html(label)}</button>`);
		}
		$$renderer.push(`<!--]--></div> <input class="form-input text-sm" aria-label="Buscar agrupamientos" placeholder="Buscar por título o curso"${attr("value", busqueda)}/></div> `);
		const each_array_1 = ensure_array_like(filas());
		if (each_array_1.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let s = each_array_1[$$index_1];
				const status = estado(s);
				$$renderer.push(`<a${attr("href", `/agrupamientos/${stringify(s.id)}`)} class="card block hover:border-indigo-400"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-bold text-indigo-700">${escape_html(nombres[s.tipo])} · ${escape_html(s.cursoNombre)}</span> <span${attr_class(`rounded-full px-2.5 py-1 text-xs font-semibold ${stringify(status === "Vigente" ? "bg-emerald-100 text-emerald-900" : status === "Votación abierta" ? "bg-indigo-100 text-indigo-800" : "bg-gray-100 text-gray-700")}`)}>${escape_html(status)}</span></div> <h2 class="mt-1 font-semibold text-gray-900">${escape_html(s.titulo)}</h2> <div class="mt-2 flex flex-wrap justify-between gap-2 text-sm"><span class="text-gray-600">${escape_html(fecha(s.fecha))}${escape_html(s.hasta ? " al " + fecha(s.hasta) : "")} · ${escape_html(s.criterio === "afinidad" ? s.cantidadVotos + " votos" : criterio[s.criterio])}</span> <span class="font-semibold text-indigo-700">${escape_html(s.grupoId ? s.tipo === "bancos" ? "Ver plano" : "Ver equipos" : "Abrir")} →</span></div></a>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push(`<p class="card text-center text-sm text-gray-600">No hay agrupamientos para mostrar con este filtro.</p>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DHOGc6E0.js.map
