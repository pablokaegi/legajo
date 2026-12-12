import { R as head, S as attr, U as stringify, W as ensure_array_like, V as escape_html, T as attr_class, a7 as clsx$1, K as derived } from './dev-A6DtAQtt.js';
import { P as PestanasGrupos } from './PestanasGrupos-DRV-W28h.js';

//#region src/routes/agrupamientos/scrum/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const nueva = derived(() => "/agrupamientos/nueva?tipo=trabajo&scrum=1" + (data.curso ? "&curso=" + data.curso : ""));
		const fecha = (d) => d.split("-").reverse().join("/");
		head("1t1zbbh", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Scrum en el aula · Alere</title>`);
			});
		});
		$$renderer.push(`<div class="mx-auto max-w-5xl space-y-5">`);
		if (data.curso) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a class="text-sm font-semibold text-[#693860]"${attr("href", `/cursos/${stringify(data.curso)}`)}>← Volver a la materia</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		PestanasGrupos($$renderer, { scrum: true });
		$$renderer.push(`<!----> <header class="flex flex-wrap items-center justify-between gap-4"><div><h1 class="text-2xl font-bold text-[#40213e]">Scrum en el aula</h1> <p class="mt-1 text-sm text-gray-600">Elegí un trabajo para organizar el próximo desafío de cada equipo.</p></div> `);
		if (data.materias.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a class="rounded-xl bg-[#55294e] px-5 py-3 font-semibold text-white"${attr("href", nueva())}>+ Armar equipos</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></header> <ol class="grid gap-3 rounded-2xl bg-[#f4edf4] p-4 text-sm text-[#53284f] sm:grid-cols-3"><li><strong>1 · Planificar el sprint</strong><p>Definan una meta corta, un plazo y cómo sabrán que terminaron.</p></li> <li><strong>2 · Hacer una daily</strong><p>En tres minutos cuenten qué lograron, qué sigue y qué ayuda necesitan.</p></li> <li><strong>3 · Mostrar y mejorar</strong><p>Presenten las evidencias y acuerden un cambio para la próxima ronda.</p></li></ol> <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold">Trabajos de la clase</h2> <form method="GET" class="flex max-w-full gap-2"><select class="form-input min-w-0 text-sm" name="curso" aria-label="Materia">`);
		$$renderer.option({
			value: "",
			selected: !data.curso
		}, ($$renderer) => {
			$$renderer.push(`Todas las materias`);
		});
		$$renderer.push(`<!--[-->`);
		const each_array = ensure_array_like(data.materias);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let m = each_array[$$index];
			$$renderer.option({
				value: m.id,
				selected: data.curso === m.id
			}, ($$renderer) => {
				$$renderer.push(`${escape_html(m.nombre)}`);
			});
		}
		$$renderer.push(`<!--]--></select> <button class="btn-secondary">Filtrar</button></form></div> <div class="grid gap-3 md:grid-cols-2">`);
		const each_array_1 = ensure_array_like(data.trabajos);
		if (each_array_1.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let t = each_array_1[$$index_1];
				$$renderer.push(`<a class="card block min-w-0 space-y-3 hover:border-[#805573]"${attr("href", `/agrupamientos/${stringify(t.id)}/scrum`)}><div class="flex flex-wrap justify-between gap-2 text-xs font-semibold"><span class="text-[#71416b]">${escape_html(t.materia)}</span> <span${attr_class(clsx$1(t.estado === "Vigente" ? "text-emerald-800" : "text-gray-600"))}>${escape_html(t.estado)}</span></div> <h3 class="break-words text-lg font-bold text-[#40213e]">${escape_html(t.titulo)}</h3> <p class="text-sm text-gray-600">${escape_html(fecha(t.inicio))}${escape_html(t.fin ? " al " + fecha(t.fin) : "")}</p> <p class="text-sm font-semibold text-[#703766]">${escape_html(t.comenzaron ? "Abrir proyecto · " + t.comenzaron + (t.comenzaron === 1 ? " equipo" : " equipos") + " con sprint" : t.estado === "Vigente" ? "Planificar primer sprint" : "Ver equipos")} →</p></a>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push(`<p class="card col-span-full text-sm">Todavía no hay equipos formados. Podés armar un trabajo por votación, sorteo o desempeño. Cuando se cierre la votación, el trabajo aparecerá acá.</p>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-B8NuKoZa.js.map
