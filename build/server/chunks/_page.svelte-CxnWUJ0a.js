import { Y as run, R as head, W as ensure_array_like, T as attr_class, V as escape_html, S as attr, U as stringify, K as derived } from './dev-A6DtAQtt.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/observaciones/nueva/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const inicial = run(() => data.preselect);
		const preselectSingle = !!(inicial.cursoId && inicial.alumnoId);
		const preselectBulk = !!(inicial.cursoId && inicial.alumnos?.length);
		let paso = preselectSingle || preselectBulk ? 3 : 1;
		let cursoSeleccionado = inicial.cursoId ? {
			id: inicial.cursoId,
			nombre: inicial.cursoNombre ?? ""
		} : null;
		let alumnos = [];
		let seleccionados = preselectSingle ? new Set([inicial.alumnoId]) : preselectBulk ? new Set(inicial.alumnos.map((a) => a.id)) : /* @__PURE__ */ new Set();
		let alumnosNombres = preselectSingle ? new Map([[inicial.alumnoId, inicial.alumnoNombre ?? ""]]) : preselectBulk ? new Map(inicial.alumnos.map((a) => [a.id, a.fullname])) : /* @__PURE__ */ new Map();
		let cargandoAlumnos = false;
		let busquedaAlumno = "";
		let busquedaCurso = "";
		const escala = [
			"1",
			"2",
			"3",
			"4",
			"5"
		].map((valor) => ({
			valor,
			texto: valor
		}));
		const criterios = [
			{
				campo: "tareaCompleta",
				nombre: "Tarea",
				opciones: [{
					valor: "true",
					texto: "Completa"
				}, {
					valor: "false",
					texto: "Incompleta"
				}]
			},
			{
				campo: "participacion",
				nombre: "Participación",
				opciones: escala
			},
			{
				campo: "trabajoAulico",
				nombre: "Trabajo áulico",
				opciones: escala
			},
			{
				campo: "actitud",
				nombre: "Conducta",
				opciones: escala
			},
			{
				campo: "celular",
				nombre: "Celular · advertencias",
				opciones: [
					"0",
					"1",
					"2",
					"3"
				].map((valor) => ({
					valor,
					texto: valor
				}))
			},
			{
				campo: "llegadaTarde",
				nombre: "Llegada tarde",
				opciones: [{
					valor: "false",
					texto: "No"
				}, {
					valor: "true",
					texto: "Sí"
				}]
			}
		];
		let activos = {};
		let valores = {
			actitud: "5",
			tareaCompleta: "true",
			participacion: "5",
			trabajoAulico: "5",
			celular: "0",
			llegadaTarde: "false"
		};
		const puedeEvaluar = derived(() => !!cursoSeleccionado && data.evaluables.includes(cursoSeleccionado.id));
		const conIndicadores = derived(() => puedeEvaluar() && criterios.some(({ campo }) => activos[campo]));
		const excepciones = derived(() => seleccionados.size ? "?alumnos=" + [...seleccionados].join(",") : "");
		let observacionTexto = "";
		let fecha = hoyDeClase();
		let alumnosFiltrados = derived(() => (alumnos));
		let cursosFiltrados = derived(() => (data.cursos));
		let alumnosPayload = derived(() => [...seleccionados].map((id) => ({
			alumnoMoodleId: id,
			alumnoNombre: alumnosNombres.get(id) ?? ""
		})));
		let nombresSeleccionados = derived(() => [...seleccionados].map((id) => alumnosNombres.get(id) ?? "").filter(Boolean));
		const ESCALA_LABELS = [
			"Muy bajo",
			"Bajo",
			"Regular",
			"Bueno",
			"Excelente"
		];
		head("f36s70", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Nueva observación — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div><div class="flex items-center gap-2 mb-1">`);
		if (paso > 1 && !preselectSingle && !preselectBulk) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button class="text-indigo-600 text-sm">← Volver</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <h1 class="text-xl font-bold text-gray-900">Nueva observación</h1></div> <div class="flex gap-1 mt-2"><!--[-->`);
		const each_array = ensure_array_like([
			1,
			2,
			3
		]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let p = each_array[$$index];
			$$renderer.push(`<div${attr_class(`h-1 flex-1 rounded-full ${stringify(p <= paso ? "bg-indigo-500" : "bg-gray-200")} transition-colors`)}></div>`);
		}
		$$renderer.push(`<!--]--></div> <p class="text-xs text-gray-400 mt-1">Paso ${escape_html(paso)} de 3${escape_html(paso === 2 && seleccionados.size > 0 ? ` — ${seleccionados.size} seleccionado/s` : "")}</p></div> `);
		if (paso > 1 && cursoSeleccionado && puedeEvaluar()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<aside class="flex flex-wrap items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4"><div class="min-w-48 flex-1"><p class="text-sm font-semibold text-indigo-900">Recomendado para registrar toda la clase</p> <p class="mt-1 text-sm text-indigo-800">Marcá solo las excepciones. Al cerrar la planilla, el resto de los presentes recibe el valor óptimo en los criterios activos.</p> `);
			if (seleccionados.size) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="mt-1 text-xs text-indigo-700">Se lleva solo la selección de ${escape_html(seleccionados.size)} estudiante/s a la planilla.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <a class="btn-primary text-center"${attr("href", `/cursos/${stringify(cursoSeleccionado.id)}/clase${stringify(excepciones())}`)}>Evaluar por curso</a></aside>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (paso === 1) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm font-medium text-gray-700">Seleccioná el curso</p> `);
			if (data.cursos.length === 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="card text-center py-8"><p class="text-gray-500 text-sm">No hay cursos disponibles</p></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span> <input type="search"${attr("value", busquedaCurso)} placeholder="Buscar curso..." class="form-input pl-9 w-full"/></div> `);
				if (cursosFiltrados().length === 0) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="card text-center py-6"><p class="text-gray-500 text-sm">Ningún curso coincide con la búsqueda.</p></div>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<div class="space-y-2"><!--[-->`);
					const each_array_1 = ensure_array_like(cursosFiltrados());
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let curso = each_array_1[$$index_1];
						$$renderer.push(`<div class="card flex items-center gap-3 flex-wrap"><button${attr_class(`min-w-44 flex-1 text-left ${stringify("")}`)}${attr("disabled", cargandoAlumnos, true)}><span class="block font-medium text-gray-900">${escape_html(curso.displayname || curso.fullname)}</span> <span class="block text-xs text-gray-600">${escape_html(curso.shortname)} · Observación puntual →</span></button> `);
						if (data.evaluables.includes(curso.id)) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<a class="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"${attr("href", `/cursos/${stringify(curso.id)}/clase`)}>Evaluar por curso</a>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></div>`);
					}
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]--> `);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (paso === 2) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-indigo-50 rounded-lg px-3 py-2 text-sm"><strong class="text-indigo-700">${escape_html(cursoSeleccionado?.nombre)}</strong> <button class="ml-2 text-xs text-gray-400 hover:text-gray-700">(cambiar)</button></div> <div class="flex gap-2"><input type="search"${attr("value", busquedaAlumno)} placeholder="Buscar alumno..." class="form-input flex-1"/> <button class="text-xs text-indigo-600 hover:underline whitespace-nowrap">Todos</button> <button class="text-xs text-gray-400 hover:underline whitespace-nowrap">Ninguno</button></div> `);
			if (seleccionados.size > 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="bg-indigo-600 text-white text-sm rounded-lg px-3 py-2 flex items-center justify-between"><span>${escape_html(seleccionados.size)} alumno/s seleccionado/s</span> <button class="bg-white text-indigo-600 text-xs font-semibold px-3 py-1 rounded-lg">Continuar →</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="space-y-2"><!--[-->`);
			const each_array_2 = ensure_array_like(alumnosFiltrados());
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let alumno = each_array_2[$$index_2];
				$$renderer.push(`<button${attr("aria-pressed", seleccionados.has(alumno.id))}${attr_class(`card w-full text-left flex items-center gap-3 transition-colors ${stringify(seleccionados.has(alumno.id) ? "border-indigo-400 bg-indigo-50" : "hover:border-indigo-200")}`)}><div${attr_class(`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center ${stringify(seleccionados.has(alumno.id) ? "bg-indigo-600 border-indigo-600" : "border-gray-300")}`)}>`);
				if (seleccionados.has(alumno.id)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="text-white text-xs font-bold">✓</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="flex-1"><p class="font-medium text-gray-900 text-sm">${escape_html(alumno.fullname)}</p></div></button>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (paso === 3) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-indigo-50 rounded-lg px-3 py-2 text-sm space-y-1"><p><strong class="text-indigo-700">${escape_html(cursoSeleccionado?.nombre)}</strong></p> `);
			if (nombresSeleccionados().length <= 3) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-gray-600">${escape_html(nombresSeleccionados().join(", "))}</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="text-gray-600">${escape_html(nombresSeleccionados().slice(0, 3).join(", "))} y ${escape_html(nombresSeleccionados().length - 3)} más</p>`);
			}
			$$renderer.push(`<!--]--> `);
			if (!preselectSingle && !preselectBulk) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button class="text-xs text-gray-400 hover:underline">← cambiar selección</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (form?.error) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">${escape_html(form.error)}</div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <form method="POST" class="space-y-5"><input type="hidden" name="cursoMoodleId"${attr("value", cursoSeleccionado?.id)}/> <input type="hidden" name="cursoNombre"${attr("value", cursoSeleccionado?.nombre)}/> <input type="hidden" name="alumnos"${attr("value", JSON.stringify(alumnosPayload()))}/> `);
			if (puedeEvaluar()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="space-y-2"><h2 class="font-semibold text-gray-900">Observación puntual</h2> <p class="text-sm text-gray-600">Se guarda lo que actives solo para la selección. Los demás alumnos quedan sin cambios.</p> <p class="text-sm text-gray-600">Solo Tarea y Participación suman si activás «Incluir observaciones puntuales» en el <a class="font-medium text-indigo-700 underline"${attr("href", `/cursos/${stringify(cursoSeleccionado?.id)}/promedio`)}>promedio</a>.</p> <!--[-->`);
				const each_array_3 = ensure_array_like(criterios);
				for (let $$index_4 = 0, $$length = each_array_3.length; $$index_4 < $$length; $$index_4++) {
					let criterio = each_array_3[$$index_4];
					const campo = criterio.campo;
					$$renderer.push(`<div${attr_class(`rounded-xl border border-gray-200 px-3 py-1 ${stringify(activos[campo] ? "bg-indigo-50" : "bg-white")}`)}><button type="button" role="switch"${attr("aria-checked", !!activos[campo])} class="flex min-h-12 w-full items-center justify-between gap-2 text-left text-sm font-medium text-gray-900">${escape_html(criterio.nombre)} <span${attr_class(`inline-flex h-6 w-11 shrink-0 items-center rounded-full ${stringify(activos[campo] ? "bg-indigo-600" : "bg-gray-300")}`)}><span${attr_class(`h-4 w-4 rounded-full bg-white shadow transition-transform ${stringify(activos[campo] ? "translate-x-6" : "translate-x-1")}`)}></span></span></button> `);
					if (activos[campo]) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div role="group"${attr("aria-label", criterio.nombre)} class="mb-2 flex gap-2"><!--[-->`);
						const each_array_4 = ensure_array_like(criterio.opciones);
						for (let $$index_3 = 0, $$length = each_array_4.length; $$index_3 < $$length; $$index_3++) {
							let opcion = each_array_4[$$index_3];
							$$renderer.push(`<button type="button"${attr("aria-pressed", valores[campo] === opcion.valor)}${attr_class(`min-h-11 flex-1 rounded-lg border text-sm font-semibold ${stringify(valores[campo] === opcion.valor ? "border-indigo-600 bg-indigo-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-indigo-300")}`)}>${escape_html(opcion.texto)}</button>`);
						}
						$$renderer.push(`<!--]--></div> `);
						if (criterio.opciones === escala) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<p class="mb-2 text-xs text-gray-600">${escape_html(ESCALA_LABELS[Number(valores[campo]) - 1])}</p>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <input type="hidden"${attr("name", campo)}${attr("value", valores[campo])}/>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div><label for="obs" class="form-label">Nota interna `);
			if (conIndicadores()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="text-gray-500 font-normal">(opcional)</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></label> <textarea id="obs"${attr("required", !conIndicadores(), true)} name="observacionTexto" rows="3" maxlength="500" placeholder="Ej: No trajo el permiso firmado para el viaje de estudios..." class="form-input resize-none">`);
			const $$body = escape_html(observacionTexto);
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</textarea> <p class="text-xs text-gray-600">Nota interna · ${escape_html(0)}/500</p> <p class="text-xs text-gray-600">En Historial podés preparar un mensaje distinto para cada familia. Esta nota queda fuera del mensaje.</p></div> <div><label for="fecha" class="form-label">Fecha</label> <input id="fecha" type="date" name="fecha"${attr("value", fecha)}${attr("max", hoyDeClase())} class="form-input"/></div> <button type="submit" class="btn-primary w-full"${attr("disabled", seleccionados.size === 0 || !conIndicadores() && !observacionTexto.trim(), true)}>`);
			if (seleccionados.size === 1) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`Guardar observación`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`Guardar observación para ${escape_html(seleccionados.size)} alumnos`);
			}
			$$renderer.push(`<!--]--></button></form>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-CxnWUJ0a.js.map
