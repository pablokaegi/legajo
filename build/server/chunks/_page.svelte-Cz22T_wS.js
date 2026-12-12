import { R as head, S as attr, V as escape_html, a8 as attr_style, W as ensure_array_like, T as attr_class, K as derived } from './dev-A6DtAQtt.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';

//#region src/routes/aula/[cursoId]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const dia = (s) => s.split("-").reverse().join("/");
		let hoy = hoyDeClase();
		const actual = derived(() => data.actual && hoy <= data.actual.hasta ? data.actual : null);
		const sesion = derived(() => data.sesion && hoy <= data.sesion.hasta ? data.sesion : null);
		const curso = derived(() => "/cursos/" + data.cursoId);
		head("19torhk", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Plano del aula · ${escape_html(data.cursoNombre)} — Legajo</title>`);
			});
		});
		$$renderer.push(`<section class="aula svelte-19torhk"><nav aria-label="Navegación del curso" class="svelte-19torhk"><a${attr("href", curso())} class="svelte-19torhk">← Volver al curso</a> `);
		if (actual()?.bancos.length && data.total) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a class="boton svelte-19torhk"${attr("href", "/pizarra/" + data.cursoId + "?tab=plano")}>Proyectar plano →</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></nav> <header class="svelte-19torhk"><p class="svelte-19torhk">${escape_html(data.cursoNombre)}</p> <h1 class="svelte-19torhk">Plano del aula</h1> `);
		if (data.division) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="svelte-19torhk">Distribución común a las materias de <strong>${escape_html(data.division)}</strong>.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></header> `);
		if (!data.total) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="aviso svelte-19torhk">No hay estudiantes con matrícula activa en esta materia.</p>`);
		} else if (!data.division) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="aviso svelte-19torhk">Primero hay que vincular esta materia con su división desde Agrupamientos.</p>`);
		} else if (!actual() && sesion()) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p class="aviso svelte-19torhk">Hay una votación de bancos abierta. El plano se publica cuando se cierra la votación.</p>`);
		} else if (!actual()) {
			$$renderer.push("<!--[3-->");
			$$renderer.push(`<p class="aviso svelte-19torhk">No hay un plano vigente. Los bancos se organizan desde Agrupamientos.</p>`);
		} else if (!actual().bancos.length) {
			$$renderer.push("<!--[4-->");
			$$renderer.push(`<p class="aviso svelte-19torhk">No se pudo leer la distribución vigente. Revisá la sesión de bancos.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="resumen svelte-19torhk"><strong>${escape_html(actual().bancos.length)} bancos</strong> <span>Del ${escape_html(dia(actual().fecha))} al ${escape_html(dia(actual().hasta))}</span></div> <div class="frente svelte-19torhk">Frente del aula</div> <ol class="plano svelte-19torhk"${attr_style("", { "--columnas": actual().columnas })}><!--[-->`);
			const each_array = ensure_array_like(actual().bancos);
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let banco = each_array[i];
				$$renderer.push(`<li class="svelte-19torhk"><h2 class="svelte-19torhk">Banco ${escape_html(i + 1)}</h2> <div class="asientos svelte-19torhk"><!--[-->`);
				const each_array_1 = ensure_array_like(banco);
				for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
					let estudiante = each_array_1[$$index];
					$$renderer.push(`<span${attr_class("svelte-19torhk", void 0, { "libre": !estudiante })}>${escape_html(estudiante?.nombre ?? "Libre")}</span>`);
				}
				$$renderer.push(`<!--]--></div></li>`);
			}
			$$renderer.push(`<!--]--></ol> `);
			if (data.sinUbicar.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<details class="svelte-19torhk"><summary class="svelte-19torhk">${escape_html(data.sinUbicar.length)} sin ubicación en la matrícula actual</summary> <p>${escape_html(data.sinUbicar.map((a) => a.nombre).join(" · "))}</p></details>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--> <footer class="svelte-19torhk">`);
		if (sesion()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a class="boton svelte-19torhk"${attr("href", "/agrupamientos/" + sesion().id)}>${escape_html(actual() ? "Ver sesión de bancos" : "Continuar votación")}</a>`);
		} else if (data.crear && !actual() && data.total >= 2) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<a class="boton svelte-19torhk"${attr("href", "/agrupamientos/nueva?tipo=bancos&curso=" + data.cursoId)}>Organizar bancos</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <a href="/agrupamientos" class="svelte-19torhk">Ir a Agrupamientos</a></footer></section>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Cz22T_wS.js.map
