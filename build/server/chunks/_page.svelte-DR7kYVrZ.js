import { R as head, W as ensure_array_like, V as escape_html, S as attr, T as attr_class, a7 as clsx$1, K as derived } from './dev-CzbBizsw.js';

//#region src/routes/gabinete/por-materia/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const fecha = new Intl.DateTimeFormat("es-AR", {
			day: "numeric",
			month: "short",
			year: "numeric",
			timeZone: "America/Argentina/Cordoba"
		});
		const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
		const corta = (s) => s.replace(/ · Campus Alere$/, "");
		const decisiones = {
			mantener: "Mantener",
			ajustar: "Ajustar",
			cerrar: "Cerrar",
			pendiente: "Pendiente de revisión"
		};
		let materia = 0;
		const lista = derived(() => data.evaluaciones.filter((e) => true));
		const estudiante = derived(() => data.alumno);
		const fallidas = derived(() => data.materias.filter((m) => m.errorLectura));
		const calificados = derived(() => data.evaluaciones.filter((e) => e.nota !== null).length);
		const sobreDiez = (e) => !e.escala && e.minimo === 0 && e.maximo === 10;
		const sobreDos = (e) => !e.escala && e.minimo === 0 && e.maximo === 2;
		const detalle = (e) => e.nombre + (e.fecha ? " · " + fecha.format(e.fecha * 1e3) : "");
		const resumen = derived(() => {
			const porCurso = /* @__PURE__ */ new Map();
			for (const e of data.evaluaciones) {
				const fila = porCurso.get(e.cursoId) ?? [];
				fila.push(e);
				porCurso.set(e.cursoId, fila);
			}
			return data.materias.map((m) => {
				const notas = (porCurso.get(m.id) ?? []).sort((a, b) => (a.fecha ?? Infinity) - (b.fecha ?? Infinity) || a.id - b.id);
				return {
					...m,
					diez: notas.filter(sobreDiez),
					dos: notas.filter(sobreDos),
					otras: notas.filter((e) => !sobreDiez(e) && !sobreDos(e))
				};
			});
		});
		const hayOtras = derived(() => resumen().some((m) => m.otras.length));
		const dia = (v) => (typeof v === "string" ? v : v.toISOString()).slice(0, 10).split("-").reverse().join("/");
		head("etufq8", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Trayectoria entre materias · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="trayectoria space-y-4 svelte-etufq8"><header class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-2xl font-bold tracking-tight text-indigo-900">Trayectoria entre materias</h2> <p class="mt-1 text-sm text-gray-600">Moodle · Evaluaciones de la demo con datos ficticios</p></div> `);
		if (estudiante()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<form method="GET" data-sveltekit-reload="" class="flex max-w-full gap-2 print:hidden">`);
			$$renderer.select({
				name: "alumno",
				"aria-label": "Estudiante",
				class: "form-input min-w-0",
				value: estudiante().id
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like(data.alumnos);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let a = each_array[$$index];
					$$renderer.option({ value: a.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(a.nombre)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(` <button type="submit" class="btn-primary w-auto! shrink-0 whitespace-nowrap">Consultar</button></form>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></header> `);
		if (data.padronesSinLeer || fallidas().length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" role="status">La información es parcial. `);
			if (data.padronesSinLeer) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`Hay ${escape_html(data.padronesSinLeer)} padrones pendientes de lectura.`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (fallidas().length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`Faltan notas de ${escape_html(fallidas().map((m) => corta(m.nombre)).join(", "))}.`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> Volvé a consultar para actualizarla.</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (estudiante()) {
			$$renderer.push("<!--[0-->");
			function notasDe($$renderer, fila, maximo) {
				$$renderer.push(`<div class="flex flex-wrap gap-1.5">`);
				const each_array_1 = ensure_array_like(fila);
				if (each_array_1.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let e = each_array_1[$$index_1];
						$$renderer.push(`<span${attr_class("rounded-lg px-2 py-1 text-center text-sm font-semibold tabular-nums " + (e.nota === null ? "bg-gray-100 text-gray-600" : maximo === 10 ? "min-w-8 bg-indigo-100 text-indigo-900" : "min-w-8 border border-indigo-200 text-indigo-800"), "svelte-etufq8")}${attr("title", detalle(e))}><span class="sr-only">${escape_html(detalle(e))} ·</span>${escape_html(e.escala ?? (e.nota === null ? "Pendiente" : numero.format(e.nota) + (maximo ? "" : "/" + numero.format(e.maximo))))}</span>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<span class="text-gray-500">—</span>`);
				}
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-800 p-5 text-white print:border print:bg-white print:text-black"><div><h3 class="font-serif text-3xl">${escape_html(estudiante().nombre)}</h3> <p class="mt-1 text-sm">${escape_html(data.materias.length)} ${escape_html(data.materias.length === 1 ? "materia" : "materias")} · ${escape_html(calificados())} ${escape_html(calificados() === 1 ? "evaluación calificada" : "evaluaciones calificadas")} · ${escape_html(data.objetivos.length)} ${escape_html(data.objetivos.length === 1 ? "objetivo" : "objetivos")} con rúbrica común</p></div> <button type="button" class="min-h-11 rounded-lg border border-white/50 px-4 text-sm font-medium hover:bg-white/10 print:hidden">Imprimir informe</button></div> <section class="card svelte-etufq8" id="calificaciones"><div class="mb-3 flex flex-wrap items-center justify-between gap-2 svelte-etufq8"><h3 class="font-semibold text-lg text-indigo-900">Notas por materia</h3> <a class="font-semibold text-indigo-700 underline underline-offset-4 print:hidden" href="#detalle-notas">Ver actividades y fechas ↓</a></div> <div class="overflow-x-auto svelte-etufq8"><table class="w-full text-left text-sm svelte-etufq8"><caption class="sr-only">Calificaciones de ${escape_html(estudiante().nombre)} ordenadas por fecha en cada escala de Moodle</caption><thead class="bg-indigo-50 text-indigo-900"><tr class="svelte-etufq8"><th scope="col" class="svelte-etufq8">Materia</th><th scope="col" class="svelte-etufq8">Sobre 10</th><th scope="col" class="svelte-etufq8">Sobre 2</th>`);
			if (hayOtras()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<th scope="col" class="svelte-etufq8">Otras escalas</th>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></tr></thead><tbody><!--[-->`);
			const each_array_2 = ensure_array_like(resumen());
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let m = each_array_2[$$index_2];
				$$renderer.push(`<tr class="border-b border-gray-100 svelte-etufq8"><th scope="row" class="svelte-etufq8"><a class="inline-block py-1 text-indigo-800 hover:underline"${attr("href", "/cursos/" + m.id + "/alumnos/" + estudiante().id + "/notas")}>${escape_html(corta(m.nombre))}</a> <a class="block text-xs font-medium underline text-indigo-700 print:hidden"${attr("href", "/cursos/" + m.id + "/promedio?alumno=" + estudiante().id)}>Ver promedio</a></th>`);
				if (m.errorLectura) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<td${attr("colspan", hayOtras() ? 3 : 2)} class="svelte-etufq8">Lectura pendiente</td>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<td class="svelte-etufq8">`);
					notasDe($$renderer, m.diez, 10);
					$$renderer.push(`<!----></td> <td class="svelte-etufq8">`);
					notasDe($$renderer, m.dos, 2);
					$$renderer.push(`<!----></td> `);
					if (hayOtras()) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<td class="svelte-etufq8">`);
						notasDe($$renderer, m.otras, null);
						$$renderer.push(`<!----></td>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]--></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <p class="mt-3 text-xs text-gray-600">De la nota más antigua a la más reciente en cada escala. Las actividades sin fecha quedan al final. Abrí una materia para ver el detalle de Moodle.</p></section> `);
			if (data.objetivos.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section aria-label="Evolución por objetivo" class="grid gap-4 lg:grid-cols-2 svelte-etufq8"><!--[-->`);
				const each_array_3 = ensure_array_like(data.objetivos);
				for (let $$index_5 = 0, $$length = each_array_3.length; $$index_5 < $$length; $$index_5++) {
					let o = each_array_3[$$index_5];
					$$renderer.push(`<article class="card flex min-w-0 flex-col gap-3 svelte-etufq8"><h3 class="text-lg font-semibold text-indigo-900">${escape_html(o.titulo)}</h3> <p${attr_class(clsx$1(o.reiterado ? "text-amber-900 font-semibold" : "text-indigo-700 font-medium"))}>${escape_html(o.lectura)}</p> <ol class="grid gap-2"><!--[-->`);
					const each_array_4 = ensure_array_like(o.serie);
					for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
						let e = each_array_4[$$index_4];
						$$renderer.push(`<li class="flex items-center gap-3 border-t border-gray-100 pt-2 svelte-etufq8"><div class="min-w-0 flex-1"><span class="block text-xs text-gray-600">${escape_html(fecha.format(e.fecha * 1e3))} · ${escape_html(corta(e.curso))}</span> <span class="font-medium">${escape_html(e.nombre)}</span></div> <div class="flex items-center gap-1" aria-hidden="true"><!--[-->`);
						const each_array_5 = ensure_array_like([1, 2]);
						for (let $$index_3 = 0, $$length = each_array_5.length; $$index_3 < $$length; $$index_3++) {
							let nivel = each_array_5[$$index_3];
							$$renderer.push(`<span${attr_class("h-2 w-5 rounded-sm sm:w-8 " + (e.nota >= nivel ? "bg-indigo-600" : "bg-gray-200"), "svelte-etufq8")}></span>`);
						}
						$$renderer.push(`<!--]--></div> <b class="text-indigo-900">${escape_html(e.nota)}/2</b></li>`);
					}
					$$renderer.push(`<!--]--></ol> <div class="mt-auto rounded-xl bg-indigo-50 p-3 text-indigo-900"><h4 class="font-semibold">Para la próxima clase</h4> <p class="mt-1">${escape_html(o.accion)}</p> `);
					if (o.clave === "MAGNITUDES") {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<a class="mt-2 inline-block font-semibold underline print:hidden" href="/gabinete/guia?estrategia=matematica">Ver estrategia, seguimiento y evidencia</a>`);
					} else if (o.clave === "DATOS") {
						$$renderer.push("<!--[1-->");
						$$renderer.push(`<a class="mt-2 inline-block font-semibold underline print:hidden" href="/gabinete/guia?estrategia=datos">Ver estrategia, seguimiento y evidencia</a>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div></article>`);
				}
				$$renderer.push(`<!--]--></section> <p class="text-xs text-gray-600">0 = sin resolver · 1 = parcial · 2 = logrado. Se señalan dos o más resultados consecutivos por debajo de 2 en la misma rúbrica para orientar la revisión docente.</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="card svelte-etufq8">Todavía no hay evaluaciones fechadas con rúbrica común. Podés consultar las notas originales por materia.</p>`);
			}
			$$renderer.push(`<!--]--> `);
			if (data.tieneCiencias) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="card border-l-4 border-l-indigo-500 svelte-etufq8"><h3 class="text-base font-semibold text-indigo-900">Revisión del apoyo de Ciencias</h3> `);
				if (data.ficha) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="mt-1">${escape_html(data.ficha.ajuste)}</p> <p class="my-1 font-medium text-indigo-700">${escape_html(data.ficha.ofrecido === "si" ? "Ofrecido" : data.ficha.ofrecido === "no" ? "Sin ofrecer" : "Oferta pendiente de confirmar")}
            · ${escape_html(decisiones[data.ficha.decision])} · ${escape_html(dia(data.ficha.revision))}</p> <p class="text-gray-600">El acuerdo corresponde a Ciencias. Para evaluar su utilidad, verificá en qué tareas se usó y qué pudo resolver con él. La evolución de otras materias por sí sola no demuestra su efecto.</p>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<p class="mt-1">${escape_html(data.errorFicha ? "No se pudo leer la ficha." : "Sin acuerdo guardado en Ciencias.")}</p>`);
				}
				$$renderer.push(`<!--]--> <div class="mt-2 flex flex-wrap gap-x-6 font-semibold text-indigo-700 print:hidden svelte-etufq8"><a class="py-2 underline"${attr("href", "/laboratorio/apoyos/fichas?alumnoId=" + estudiante().id)}>Abrir ficha de apoyos</a> <a class="py-2 underline"${attr("href", "/gabinete/aula-ciencias#alumno-" + estudiante().id)}>Ver oral y cuestionario</a></div></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <section class="card svelte-etufq8" id="detalle-notas"><header class="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 class="text-lg font-semibold text-indigo-900">Evaluaciones de Moodle</h3> `);
			$$renderer.select({
				class: "form-input max-w-full sm:w-auto! print:hidden",
				"aria-label": "Filtrar evaluaciones por materia",
				value: materia
			}, ($$renderer) => {
				$$renderer.option({ value: 0 }, ($$renderer) => {
					$$renderer.push(`Todas las materias`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array_6 = ensure_array_like(data.materias);
				for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
					let m = each_array_6[$$index_6];
					$$renderer.option({ value: m.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(corta(m.nombre))}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</header> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="mb-2 text-sm text-gray-600">Cada actividad conserva su escala. Las fechas corresponden a la calificación.</p> `);
			const each_array_7 = ensure_array_like(lista());
			if (each_array_7.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
					let e = each_array_7[$$index_7];
					$$renderer.push(`<div class="flex items-center justify-between gap-3 border-t border-gray-100 py-2.5 svelte-etufq8"><div><p class="text-xs text-gray-600">${escape_html(e.fecha ? fecha.format(e.fecha * 1e3) : "Sin fecha")} · ${escape_html(corta(e.curso))}</p> <a class="font-semibold text-indigo-700 hover:underline"${attr("href", "/cursos/" + e.cursoId + "/alumnos/" + estudiante().id + "/notas")}>${escape_html(e.nombre)}</a></div> <span class="shrink-0 font-semibold tabular-nums">${escape_html(e.escala ?? (e.nota === null ? "Pendiente" : numero.format(e.nota) + "/" + numero.format(e.maximo)))}</span></div>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p class="py-3">Sin evaluaciones visibles para esta selección.</p>`);
			}
			$$renderer.push(`<!--]--></section> <p class="text-xs text-gray-500">Informe reservado para el equipo autorizado de la institución.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="card svelte-etufq8">No hay estudiantes con matrícula activa en los cursos habilitados para tu cuenta.</p>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DR7kYVrZ.js.map
