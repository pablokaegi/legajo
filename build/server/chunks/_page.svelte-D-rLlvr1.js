import { R as head, W as ensure_array_like, V as escape_html, S as attr } from './dev-A6DtAQtt.js';
import { I as IconoLegajo } from './IconoLegajo-Xro07Roh.js';

//#region src/routes/preceptor/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		head("1lgen6f", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Panel de preceptor — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-3"><div class="flex flex-wrap items-center justify-between gap-3"><h1 class="text-xl font-bold text-gray-900">Preceptoría</h1> <a class="btn-secondary print:hidden" href="/agrupamientos?tipo=bancos">Bancos del curso</a> <a class="rounded-lg bg-indigo-700 px-4 py-3 text-sm font-semibold text-white print:hidden" href="/preceptor/faltas/nueva">Registrar falta</a></div> <section class="card space-y-3"><h2 class="font-semibold text-gray-900">Asistencia mensual · uso interno</h2> `);
		if (data.cursos.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<form method="GET" class="flex flex-wrap items-end gap-2 print:hidden"><label class="min-w-0 flex-auto"><span class="form-label">Curso</span> <select name="curso" class="form-input"><!--[-->`);
			const each_array = ensure_array_like(data.cursos);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let c = each_array[$$index];
				$$renderer.option({
					value: c.id,
					selected: c.id === data.curso?.id
				}, ($$renderer) => {
					$$renderer.push(`${escape_html(c.nombre)}`);
				});
			}
			$$renderer.push(`<!--]--></select></label> <label><span class="form-label">Mes</span> <input type="month" class="form-input" name="mes" required=""${attr("value", data.mes)}${attr("max", data.hoy.slice(0, 7))}/></label> <button type="submit" class="rounded-lg bg-indigo-100 px-4 py-3 text-sm font-semibold text-indigo-800">Consultar</button></form>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.sinLectura) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="text-sm text-amber-800">No se pudo consultar la matrícula de Moodle. El registro de faltas sigue disponible.</p>`);
		} else if (!data.curso) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="text-sm text-gray-700">No hay cursos disponibles para tu cuenta.</p>`);
		} else if (!data.alumnos.length) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p class="text-sm text-gray-700">Este curso no tiene estudiantes activos.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			const curso = data.curso;
			$$renderer.push(`<p class="text-sm text-gray-700">${escape_html(curso.nombre)} · ${escape_html(data.mes.split("-").reverse().join("/"))} · Matrícula activa de Moodle</p> <div class="overflow-x-auto"><table class="w-full text-center text-sm tabular-nums"><thead class="bg-indigo-50 text-indigo-800"><tr><th scope="col" class="p-2 text-left">Estudiante</th><th scope="col">Ausencias</th><th scope="col" class="px-2">Retrasos</th><th scope="col">Salidas anticipadas</th><th scope="col" class="print:hidden">Familia</th></tr></thead><tbody><!--[-->`);
			const each_array_1 = ensure_array_like(data.alumnos);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let a = each_array_1[$$index_1];
				$$renderer.push(`<tr class="border-b border-gray-100"><th scope="row" class="p-2 text-left"><a class="inline-block py-2 text-indigo-700 underline underline-offset-2"${attr("href", "/preceptor/legajo/" + a.id + "?curso=" + curso.id)}>${escape_html(a.nombre)}</a></th><td>${escape_html(a.ausencias)}</td><td>${escape_html(a.retrasos)}</td><td>${escape_html(a.salidas)}</td><td class="print:hidden"><a${attr("href", "/preceptor/familias?curso=" + curso.id + "&alumno=" + a.id + "&mes=" + data.mes)}${attr("aria-label", "Preparar informe para la familia de " + a.nombre)} class="inline-block text-emerald-800 px-2 py-3 underline underline-offset-2">Informe</a></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <p class="text-xs text-gray-600">Cada columna cuenta días distintos con registros del curso. Un cero indica que no hay incidencias de ese tipo. La asistencia diaria requiere confirmación.</p> <button type="button" class="btn-secondary text-sm print:hidden">Imprimir informe o guardar PDF</button>`);
		}
		$$renderer.push(`<!--]--></section> <div class="grid grid-cols-2 gap-3 print:hidden"><a href="/preceptor/familias" class="card text-center py-6 space-y-2"><div class="flex justify-center text-emerald-800">`);
		IconoLegajo($$renderer, {
			nombre: "informe",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Informes a familias</p> <p class="text-xs text-gray-600">Revisar un informe individual y compartirlo por WhatsApp</p></a> <a href="/preceptor/libro" class="card text-center py-6 space-y-2"><div class="flex justify-center text-indigo-700">`);
		IconoLegajo($$renderer, {
			nombre: "historial",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Libro disciplinario</p> <p class="text-xs text-gray-600">Consultar asientos, firmar y registrar constancias</p></a> <a href="/preceptor/faltas" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2"><div class="flex justify-center text-indigo-700">`);
		IconoLegajo($$renderer, {
			nombre: "calendario",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Faltas</p> <p class="text-xs text-gray-600">Registrar y consultar ausencias</p></a> <a href="/preceptor/amonestaciones" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2"><div class="flex justify-center text-indigo-700">`);
		IconoLegajo($$renderer, {
			nombre: "aviso",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Amonestaciones</p> <p class="text-xs text-gray-600">Leve, mediana y grave</p></a> `);
		if (data.puedeReincorporar) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a href="/preceptor/reincorporaciones" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2"><div class="flex justify-center text-indigo-700">`);
			IconoLegajo($$renderer, {
				nombre: "listo",
				size: 26
			});
			$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Reincorporaciones</p> <p class="text-xs text-gray-600">Solicitudes y resoluciones de Dirección</p></a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <a href="/preceptor/actas" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2"><div class="flex justify-center text-indigo-700">`);
		IconoLegajo($$renderer, {
			nombre: "informe",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Actas</p> <p class="text-xs text-gray-600">Documentos de seguimiento</p></a> <a href="/institucional/salidas" class="card col-span-2 text-center py-5 space-y-1"><div class="flex justify-center text-indigo-700">`);
		IconoLegajo($$renderer, {
			nombre: "salida",
			size: 26
		});
		$$renderer.push(`<!----></div> <p class="font-semibold text-gray-800">Salidas y viajes</p> <p class="text-xs text-gray-600">Gestionar autorizaciones individuales con cada familia</p></a></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-D-rLlvr1.js.map
