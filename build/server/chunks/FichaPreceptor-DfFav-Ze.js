import { W as ensure_array_like, V as escape_html, S as attr, K as derived } from './dev-CzbBizsw.js';

//#region src/lib/components/FichaPreceptor.svelte
function FichaPreceptor($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ficha, mes, hasta } = $$props;
		const opciones = derived(() => {
			const nombres = /* @__PURE__ */ new Set();
			const repetidos = /* @__PURE__ */ new Set();
			for (const a of ficha.alumnos) {
				if (nombres.has(a.nombre)) repetidos.add(a.nombre);
				nombres.add(a.nombre);
			}
			return repetidos;
		});
		if (ficha.curso) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="filtros card print:hidden svelte-dzeaq5"><form method="GET" class="svelte-dzeaq5"><label class="svelte-dzeaq5"><span class="form-label">Curso</span> <select name="curso" required="" class="form-input"><!--[-->`);
			const each_array = ensure_array_like(ficha.cursos);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let c = each_array[$$index];
				$$renderer.option({
					value: c.id,
					selected: c.id === ficha.curso.id
				}, ($$renderer) => {
					$$renderer.push(`${escape_html(c.nombre)}`);
				});
			}
			$$renderer.push(`<!--]--></select></label> `);
			if (mes) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<input type="hidden" name="mes"${attr("value", mes)}/>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <button type="submit" class="btn-secondary svelte-dzeaq5">Cambiar curso</button></form> `);
			if (ficha.alumnos.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<form method="GET" class="svelte-dzeaq5"><input type="hidden" name="curso"${attr("value", ficha.curso.id)}/> <label class="svelte-dzeaq5"><span class="form-label">Estudiante de ${escape_html(ficha.curso.nombre)}</span> <select name="alumno" required="" class="form-input">`);
				$$renderer.option({
					value: "",
					disabled: true,
					selected: !ficha.alumno
				}, ($$renderer) => {
					$$renderer.push(`Seleccioná un estudiante`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array_1 = ensure_array_like(ficha.alumnos);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let a = each_array_1[$$index_1];
					$$renderer.option({
						value: a.id,
						selected: a.id === ficha.alumno?.id
					}, ($$renderer) => {
						$$renderer.push(`${escape_html(a.nombre)}${escape_html(opciones().has(a.nombre) ? " · ID " + a.id : "")}`);
					});
				}
				$$renderer.push(`<!--]--></select></label> `);
				if (mes) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<label class="mes svelte-dzeaq5"><span class="form-label">Mes</span> <input class="form-input" type="month" name="mes" required=""${attr("max", hasta)}${attr("value", mes)}/></label>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button type="submit" class="btn-primary svelte-dzeaq5">Consultar</button></form>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p>El curso no tiene estudiantes activos.</p>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="card">No hay cursos disponibles en tu cuenta de Preceptoría.</p>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}

export { FichaPreceptor as F };
//# sourceMappingURL=FichaPreceptor-DfFav-Ze.js.map
