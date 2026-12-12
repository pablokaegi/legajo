import { Y as run, R as head, V as escape_html, S as attr, W as ensure_array_like, T as attr_class, U as stringify, K as derived } from './dev-A6DtAQtt.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/agrupamientos/nueva/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		let bancos = derived(() => data.tipo === "bancos");
		let criterio = "afinidad";
		let fecha = run(() => data.hoy);
		let base = run(() => data.disponibles[0]?.id);
		let enviando = false;
		let division = derived(() => (data.divisiones.find((d) => d.actual) ?? data.divisiones[0])?.id);
		let materia = derived(() => (data.materias.find((m) => m.id === data.curso) ?? data.materias[0])?.id);
		head("2q686e", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(bancos() ? "Distribuir bancos" : "Crear equipos")} · Legajo</title>`);
			});
		});
		$$renderer.push(`<section class="mx-auto max-w-2xl space-y-4"><a class="text-sm font-medium text-indigo-700" href="/agrupamientos">← Agrupamientos</a> <header class="space-y-1"><p class="text-xs font-bold uppercase tracking-wider text-indigo-700">${escape_html(bancos() ? "Preceptoría y docentes · Por curso" : "Docentes · Por materia")}</p> <h1 class="text-2xl font-bold text-gray-900">${escape_html(bancos() ? "Distribuir los bancos" : "Armar equipos de trabajo")}</h1> <p class="text-sm text-gray-600">${escape_html(bancos() ? "El curso comparte un solo plano durante el período elegido. Podés abrir la votación antes del primer día." : "Elegí cuántos estudiantes trabajarán juntos y cómo formar los equipos.")}</p></header> `);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert" class="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">${escape_html(form.error)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.caido) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert">No se pudo verificar la matrícula en Moodle. Volvé a intentar.</p>`);
		} else if (bancos() && !data.divisiones.length) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="card text-sm">${escape_html(data.admin ? "Vinculá las materias del curso una sola vez para empezar." : "Pedile a administración que vincule las materias de tu curso y revise tus permisos.")}</p>`);
		} else if (!bancos() && !data.materias.length) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p class="card">Esta opción está disponible para docentes de la materia y administración.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<form method="POST" action="?/crear" class="card space-y-4"><input type="hidden" name="tipo"${attr("value", data.tipo)} class="svelte-2q686e"/> `);
			if (!bancos() && data.scrum) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<input type="hidden" name="scrum" value="1" class="svelte-2q686e"/> <p class="text-sm font-medium text-[#613968]">${escape_html("La pestaña Scrum se habilita al cerrar la votación." )}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (bancos()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<label class="svelte-2q686e">Curso y división`);
				$$renderer.select({
					class: "form-input w-full",
					name: "division",
					value: division(),
					required: true
				}, ($$renderer) => {
					$$renderer.push(`<!--[-->`);
					const each_array = ensure_array_like(data.divisiones);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let d = each_array[$$index];
						$$renderer.option({ value: d.id }, ($$renderer) => {
							$$renderer.push(`${escape_html(d.nombre)}`);
						});
					}
					$$renderer.push(`<!--]-->`);
				}, "svelte-2q686e");
				$$renderer.push(`</label> <input type="hidden" name="criterio" value="afinidad" class="svelte-2q686e"/><input type="hidden" name="tamano" value="2" class="svelte-2q686e"/>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<label class="svelte-2q686e">Materia`);
				$$renderer.select({
					name: "materia",
					class: "form-input w-full",
					value: materia(),
					required: true
				}, ($$renderer) => {
					$$renderer.push(`<!--[-->`);
					const each_array_1 = ensure_array_like(data.materias);
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let m = each_array_1[$$index_1];
						$$renderer.option({ value: m.id }, ($$renderer) => {
							$$renderer.push(`${escape_html(m.nombre)}`);
						});
					}
					$$renderer.push(`<!--]-->`);
				}, "svelte-2q686e");
				$$renderer.push(`</label> <label class="svelte-2q686e">Máximo de integrantes por equipo<select class="form-input w-full svelte-2q686e" name="tamano"><!--[-->`);
				const each_array_2 = ensure_array_like([
					2,
					3,
					4,
					5,
					6,
					7,
					8,
					9,
					10
				]);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let n = each_array_2[$$index_2];
					$$renderer.option({
						value: n,
						selected: n === 4
					}, ($$renderer) => {
						$$renderer.push(`${escape_html(n)}`);
					});
				}
				$$renderer.push(`<!--]--></select></label> <fieldset><legend class="mb-2 text-sm font-bold">Cómo armar los equipos</legend> <div class="grid grid-cols-1 gap-2 sm:grid-cols-3"><!--[-->`);
				const each_array_3 = ensure_array_like([
					["afinidad", "Por votación"],
					["azar", "Al azar"],
					["desempeno", "Por desempeño"]
				]);
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let opcion = each_array_3[$$index_3];
					$$renderer.push(`<label${attr_class(`cursor-pointer rounded-xl border p-3 ${stringify(criterio === opcion[0] ? "border-indigo-500 bg-indigo-50" : "")}`, "svelte-2q686e")}><input type="radio" name="criterio"${attr("checked", criterio === opcion[0], true)}${attr("value", opcion[0])} class="svelte-2q686e"/> ${escape_html(opcion[1])}</label>`);
				}
				$$renderer.push(`<!--]--></div></fieldset>`);
			}
			$$renderer.push(`<!--]--> `);
			if (bancos() || criterio === "afinidad") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950"><strong>Cada estudiante puntúa a cinco compañeros del 1 al 5.</strong> <p class="mt-1">El sorteo se conserva si vuelve a entrar. Si hay menos de cinco compañeros, aparecen todos. Puede pedir en privado que lo separen de una sola persona del curso.</p> <p class="mt-1">Con el último voto se guardan ${escape_html(bancos() ? "los bancos en parejas" : "los equipos")}. Cada pedido de separación se respeta, incluso si hace falta dejar un lugar libre.</p></div>`);
			}
			$$renderer.push(`<!--]--> <label class="svelte-2q686e">Nombre de ${escape_html(bancos() ? "la distribución" : "la actividad")} <input class="form-input w-full svelte-2q686e" name="titulo" maxlength="150" required=""${attr("placeholder", bancos() ? "Ej. Bancos de marzo" : "Ej. Investigación sobre el agua")}/></label> <div class="grid gap-3 sm:grid-cols-2"><label class="svelte-2q686e">Desde<input class="form-input w-full svelte-2q686e" type="date" name="fecha"${attr("value", fecha)} required=""/></label> <label class="svelte-2q686e">Hasta inclusive<input class="form-input w-full svelte-2q686e" type="date" name="hasta"${attr("min", fecha > data.hoy ? fecha : data.hoy)}${attr("value", data.hasta)} required=""/></label></div> <p class="text-xs text-gray-600">Al terminar el período se habilitan la evaluación del equipo adulto y la encuesta individual.</p> <button class="btn-primary w-full"${attr("disabled", enviando, true)}>${escape_html(bancos() || criterio === "afinidad" ? "Abrir votación" : "Generar equipos")}</button></form>`);
		}
		$$renderer.push(`<!--]--> `);
		if (bancos() && data.admin && data.disponibles.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<details class="card"${attr("open", !data.divisiones.length, true)}><summary class="cursor-pointer font-semibold text-indigo-800">Vincular materias a un curso</summary> <form method="POST" action="?/division" class="mt-3 space-y-4"><label class="svelte-2q686e">Nombre del curso y división<input class="form-input w-full svelte-2q686e" name="nombre" maxlength="100" required="" placeholder="Ej. 2.º A · Turno mañana"/></label> <label class="svelte-2q686e">Matrícula de referencia`);
			$$renderer.select({
				class: "form-input w-full",
				name: "base",
				required: true,
				value: base
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_4 = ensure_array_like(data.disponibles);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let c = each_array_4[$$index_4];
					$$renderer.option({ value: c.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(c.nombre)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			}, "svelte-2q686e");
			$$renderer.push(`</label> <fieldset class="space-y-1"><legend class="text-sm font-semibold">Otras materias de la misma división</legend> <!--[-->`);
			const each_array_5 = ensure_array_like(data.disponibles.filter((c) => c.id !== base));
			for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
				let c = each_array_5[$$index_5];
				$$renderer.push(`<label class="py-1 svelte-2q686e"><input type="checkbox" name="materias"${attr("value", c.id)} class="svelte-2q686e"/> ${escape_html(c.nombre)}</label>`);
			}
			$$renderer.push(`<!--]--></fieldset> <p class="text-xs text-gray-600">Incluí solo materias con el mismo padrón. Una materia puede pertenecer a una sola división. El curso de referencia ya queda incluido.</p> <button class="btn-primary">Guardar curso y materias</button></form></details>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Bv1QViAu.js.map
