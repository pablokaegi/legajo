import { R as head, V as escape_html, S as attr, U as stringify, T as attr_class, W as ensure_array_like, K as derived } from './dev-A6DtAQtt.js';

//#region src/routes/cursos/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busqueda = "";
		let seleccionados = /* @__PURE__ */ new Set();
		const esPreceptorODir = derived(() => data.puedePreceptoria);
		const seleccionGrupal = derived(() => esPreceptorODir() || data.puedeEvaluar);
		const rutaClase = derived(() => "/cursos/" + data.cursoId + "/clase" + (seleccionados.size ? "?alumnos=" + [...seleccionados].join(",") : ""));
		let alumnosFiltrados = derived(() => busqueda.trim().length === 0 ? data.alumnos : data.alumnos.filter((a) => a.fullname.toLowerCase().includes(busqueda.toLowerCase())));
		function urlBulk(destino) {
			const ids = [...seleccionados].join(",");
			if (destino === "observaciones") {
				if (seleccionados.size === 1) {
					const id = [...seleccionados][0];
					const alumno = data.alumnos.find((a) => a.id === id);
					const nombre = encodeURIComponent(alumno?.fullname ?? "");
					return `/observaciones/nueva?cursoId=${data.cursoId}&alumnoId=${id}&alumnoNombre=${nombre}`;
				}
				return `/observaciones/nueva?cursoId=${data.cursoId}&alumnos=${ids}`;
			}
			const base = `/preceptor/${destino}/nueva`;
			if (destino === "faltas") return `${base}?cursoId=${data.cursoId}&alumnos=${ids}`;
			if (seleccionados.size === 1) {
				const id = [...seleccionados][0];
				return `${base}?cursoId=${data.cursoId}&alumnoId=${id}`;
			}
			return `${base}?cursoId=${data.cursoId}&alumnos=${ids}`;
		}
		head("s0lrw2", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(data.cursoNombre)} — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div><a href="/cursos" class="text-indigo-600 text-sm hover:underline">← Cursos</a> <h1 class="text-xl font-bold text-gray-900 mt-1">${escape_html(data.cursoNombre)}</h1></div> `);
		if (data.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">${escape_html(data.error)}</div>`);
		} else if (data.alumnos.length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="card text-center py-10"><p class="text-gray-500">No hay alumnos en este curso</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			if (data.puedePromedio) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<nav aria-label="Evaluación del curso" class="flex flex-wrap gap-2"><a class="rounded-xl bg-[#613968] text-white text-center font-semibold px-4 py-3 flex-1 min-w-44"${attr("href", `/cursos/${stringify(data.cursoId)}/evaluaciones`)}>Orales y evaluaciones</a> `);
				if (data.puedeEvaluar) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a class="rounded-xl bg-[#4b2d50] text-white text-center font-semibold px-4 py-3 flex-1"${attr("href", rutaClase())}>Planilla de clase</a> <a class="rounded-xl border border-[#c4a9c0] bg-white text-[#4b2d50] text-center font-semibold px-4 py-3 flex-1 min-w-40"${attr("href", `/agrupamientos/scrum?curso=${stringify(data.cursoId)}`)}>Scrum en el aula</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <a class="rounded-xl border border-[#c4a9c0] bg-white text-[#4b2d50] text-center font-semibold px-4 py-3 flex-1"${attr("href", `/cursos/${stringify(data.cursoId)}/promedio`)}>Notas y promedio</a></nav>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span> <input type="search"${attr("value", busqueda)} placeholder="Buscar alumno..." class="form-input pl-8"/></div> <div class="flex items-center justify-between"><p class="text-sm text-gray-500">${escape_html(alumnosFiltrados().length)}${escape_html("")} alumno/s</p> `);
			if (seleccionGrupal()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex gap-3 text-xs"><button class="text-indigo-600 hover:underline">Seleccionar todos</button> `);
				if (seleccionados.size > 0) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button class="text-gray-400 hover:underline">Ninguno</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div${attr_class("space-y-2", void 0, { "pb-48": seleccionados.size > 0 })}><!--[-->`);
			const each_array = ensure_array_like(alumnosFiltrados());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let alumno = each_array[$$index];
				$$renderer.push(`<div${attr_class(`card flex items-center gap-3 ${stringify(seleccionGrupal() && seleccionados.has(alumno.id) ? "border-indigo-400 bg-indigo-50" : "")}`)}>`);
				if (seleccionGrupal()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button${attr("aria-pressed", seleccionados.has(alumno.id))}${attr_class(`w-9 h-9 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition-colors ${stringify(seleccionados.has(alumno.id) ? "bg-indigo-600 border-indigo-600" : "border-gray-300 hover:border-indigo-400")}`)}${attr("aria-label", `Seleccionar ${stringify(alumno.fullname)}`)}>`);
					if (seleccionados.has(alumno.id)) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span class="text-white text-xs font-bold leading-none">✓</span>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0"><span class="text-indigo-600 font-semibold text-sm">${escape_html(alumno.firstname[0])}${escape_html(alumno.lastname[0])}</span></div> <div class="flex-1 min-w-0"><p class="font-medium text-gray-900 truncate">${escape_html(alumno.fullname)}</p> `);
				if (alumno.email) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-xs text-gray-400 truncate">${escape_html(alumno.email)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="flex gap-2 flex-shrink-0"><a${attr("href", `/cursos/${stringify(data.cursoId)}/alumnos/${stringify(alumno.id)}/notas?nombre=${stringify(encodeURIComponent(alumno.fullname))}`)} class="text-sm text-indigo-600 hover:underline" title="Ver notas">📊</a> <a${attr("href", `/observaciones/nueva?cursoId=${stringify(data.cursoId)}&alumnoId=${stringify(alumno.id)}&alumnoNombre=${stringify(encodeURIComponent(alumno.fullname))}`)} class="text-sm text-indigo-600 hover:underline" title="Registrar observación">✏️</a> `);
				if (esPreceptorODir()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", `/preceptor/legajo/${stringify(alumno.id)}?curso=${stringify(data.cursoId)}`)} class="text-sm text-indigo-600 hover:underline" title="Ver legajo completo">📋</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (seleccionGrupal() && seleccionados.size > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="fixed bottom-16 sm:bottom-4 left-0 right-0 flex justify-center px-4 z-20 pointer-events-none"><div class="bg-gray-900 text-white rounded-2xl shadow-xl px-4 py-3 flex flex-wrap items-center gap-2 max-w-3xl w-full pointer-events-auto"><span class="text-sm font-semibold flex-1">${escape_html(seleccionados.size)} alumno${escape_html(seleccionados.size !== 1 ? "s" : "")} seleccionado${escape_html(seleccionados.size !== 1 ? "s" : "")}</span> `);
			if (data.puedeEvaluar) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a${attr("href", rutaClase())} class="bg-purple-100 text-purple-950 text-sm font-semibold px-3 py-3 rounded-lg">Evaluar en grupo</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <a${attr("href", urlBulk("observaciones"))} class="bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap" title="Registrar observación">✏️ Observ.</a> `);
			if (esPreceptorODir()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a${attr("href", urlBulk("faltas"))} class="bg-amber-500 hover:bg-amber-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap" title="Registrar falta">⏳ Falta</a> <a${attr("href", urlBulk("amonestaciones"))} class="bg-red-500 hover:bg-red-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap" title="Registrar amonestación">⚠️ Amonest.</a> `);
				if (data.puedeReincorporar) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", urlBulk("reincorporaciones"))} class="bg-green-600 hover:bg-green-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap" title="Registrar reincorporación">↩️ Reinc.</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <button class="text-gray-400 hover:text-white text-sm px-1 transition-colors" aria-label="Cerrar barra">✕</button></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Dr4jRqZO.js.map
