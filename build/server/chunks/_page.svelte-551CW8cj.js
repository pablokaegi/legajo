import { R as head, S as attr, V as escape_html, W as ensure_array_like, K as derived } from './dev-A6DtAQtt.js';
import { o as origenObservacion, i as indicadoresClase, a as mensajeClase } from './familia-CShVUKsA.js';
import './client-MM_a4Frd.js';
import { C as CompartirFamilia } from './CompartirFamilia-77Gnlth3.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/observaciones/historial/InformeClase.svelte
function InformeClase($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { clase } = $$props;
		let campos = [];
		let mensaje = "";
		const disponibles = derived(() => indicadoresClase(clase));
		const texto = derived(() => mensajeClase(clase, campos, mensaje));
		$$renderer.push(`<section class="border-t pt-3 space-y-3 text-sm print:hidden"><h3 class="font-semibold text-gray-900">Informe de clase para la familia</h3> <p class="text-gray-600">Elegí qué incluir de esta clase o escribí una síntesis. La nota interna queda fuera del informe.</p> `);
		if (disponibles().length > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<fieldset class="flex gap-3 flex-wrap"><legend class="sr-only">Indicadores para compartir</legend> <!--[-->`);
			const each_array = ensure_array_like(disponibles());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let indicador = each_array[$$index];
				$$renderer.push(`<label class="flex gap-2 items-center"><input type="checkbox"${attr("checked", campos.includes(indicador.campo), true)}${attr("value", indicador.campo)}/> ${escape_html(indicador.texto)}</label>`);
			}
			$$renderer.push(`<!--]--></fieldset>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <label class="block space-y-1"><span class="font-medium">Mensaje para la familia</span> <textarea rows="3" maxlength="1200" class="form-input text-sm" placeholder="Qué logró, qué necesita practicar y cómo acompañar desde casa. Omití nombres de compañeros y datos sensibles.">`);
		const $$body = escape_html(mensaje);
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</textarea></label> `);
		if (texto()) {
			$$renderer.push("<!--[0-->");
			CompartirFamilia($$renderer, {
				titulo: "Informe de clase",
				texto: texto(),
				destino: clase.alumnoNombre
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
//#endregion
//#region src/routes/observaciones/historial/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let filtroAlumno = derived(() => data.filtros.alumno);
		let filtroCurso = derived(() => data.filtros.curso);
		let exportando = false;
		let informeAbierto = null;
		head("1ytfmno", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Historial — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex items-center justify-between"><h1 class="text-xl font-bold text-gray-900">Historial</h1> <a href="/observaciones/nueva" class="text-sm text-indigo-600 hover:underline">+ Nueva</a></div> `);
		if (data.guardado) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">✓ Observación guardada correctamente</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="card space-y-3"><p class="text-sm font-medium text-gray-700">Buscar alumno o curso</p> <div class="grid grid-cols-2 gap-2"><div><label for="filtro-alumno" class="form-label text-xs">Alumno</label> <input id="filtro-alumno" type="search"${attr("value", filtroAlumno())} placeholder="Nombre o apellido" class="form-input text-sm py-2"/></div> <div><label for="filtro-curso" class="form-label text-xs">Curso</label> <input id="filtro-curso" type="search"${attr("value", filtroCurso())} placeholder="Nombre del curso" class="form-input text-sm py-2"/></div></div> <div class="flex gap-2"><button class="btn-primary py-2 text-sm">Buscar</button> `);
		if (filtroAlumno() || filtroCurso()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button class="btn-secondary py-2 text-sm">Limpiar</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div> `);
		if (data.observaciones.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="card text-center py-10"><p class="text-gray-500">No hay observaciones registradas</p> <a href="/observaciones/nueva" class="text-indigo-600 text-sm mt-2 inline-block">Registrar la primera</a></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="card space-y-3"><div><p class="text-sm font-medium text-gray-700">Archivos de uso interno</p> <p class="text-xs text-gray-400">Hasta 500 registros con matrícula activa. Estos archivos pueden incluir notas internas y varios estudiantes. Para WhatsApp o correo, prepará un informe individual debajo de cada observación.</p></div> <div class="grid grid-cols-2 gap-2"><button${attr("disabled", exportando, true)} class="btn-secondary py-2 text-sm">PDF</button> <button${attr("disabled", exportando, true)} class="btn-secondary py-2 text-sm">Excel</button></div></div> <p class="text-sm text-gray-500">${escape_html(data.total)} registro/s · Página ${escape_html(data.page)} de ${escape_html(data.totalPages)}</p> <div class="space-y-3"><!--[-->`);
			const each_array = ensure_array_like(data.observaciones);
			for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
				let obs = each_array[$$index_1];
				$$renderer.push(`<div class="card space-y-2"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><button class="font-semibold text-gray-900 truncate hover:text-indigo-600 transition-colors text-left">${escape_html(obs.alumnoNombre)}</button> <p class="text-xs text-gray-600">${escape_html(obs.cursoNombre)} · ID Moodle ${escape_html(obs.alumnoMoodleId)}</p></div> <div class="flex items-center gap-2 flex-shrink-0"><span class="text-xs text-gray-400">${escape_html(obs.fecha)}</span></div></div> <p class="text-xs font-medium text-indigo-700">${escape_html(origenObservacion(obs))}</p> <div class="flex flex-wrap gap-2 text-sm"><!--[-->`);
				const each_array_1 = ensure_array_like(indicadoresClase(obs));
				for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
					let indicador = each_array_1[$$index];
					$$renderer.push(`<span class="rounded-md bg-gray-100 px-2 py-1 text-gray-800">${escape_html(indicador.texto)}</span>`);
				}
				$$renderer.push(`<!--]--></div> `);
				if (obs.observacionTexto) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm text-gray-600 border-t border-gray-100 pt-2 italic"><strong>Nota interna</strong> · ${escape_html(obs.observacionTexto)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button type="button" class="btn-secondary py-2 text-sm print:hidden"${attr("aria-expanded", informeAbierto === obs.id)}>${escape_html(informeAbierto === obs.id ? "Cerrar informe" : "Informe para la familia · WhatsApp")}</button> `);
				if (informeAbierto === obs.id) {
					$$renderer.push("<!--[0-->");
					InformeClase($$renderer, { clase: obs });
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (data.totalPages > 1) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex items-center justify-center gap-3 pt-2"><button${attr("disabled", data.page <= 1, true)} class="btn-secondary py-2 px-4 text-sm w-auto">Anterior</button> <span class="text-sm text-gray-500">${escape_html(data.page)} / ${escape_html(data.totalPages)}</span> <button${attr("disabled", data.page >= data.totalPages, true)} class="btn-secondary py-2 px-4 text-sm w-auto">Siguiente</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-551CW8cj.js.map
