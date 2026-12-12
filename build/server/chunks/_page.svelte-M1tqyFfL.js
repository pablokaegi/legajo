import { R as head, S as attr, V as escape_html, W as ensure_array_like, U as stringify } from './dev-CzbBizsw.js';
import './client-BbVAI6Gp.js';
import './internal-DqDgbs2-.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/preceptor/reincorporaciones/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const pagina = (p) => "?" + new URLSearchParams({
			page: String(p),
			alumno: data.alumnoQ
		});
		head("1173uj7", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Reincorporaciones — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex flex-wrap gap-2 items-center justify-between"><h2 class="text-lg font-bold text-gray-900">Reincorporaciones</h2> <a href="/preceptor/reincorporaciones/nueva" class="btn-primary text-sm">+ Nueva solicitud</a></div> <p class="text-sm text-gray-600">Preceptoría registra la solicitud. Dirección revisa cada caso y confirma con la referencia de su decisión. Las faltas se conservan.</p> <form method="GET" class="flex gap-2"><input class="form-input flex-1 min-w-0" type="search" name="alumno"${attr("value", data.alumnoQ)} maxlength="200" placeholder="Buscar por estudiante" aria-label="Buscar por estudiante"/> <button type="submit" class="btn-primary text-sm">Buscar</button> `);
		if (data.alumnoQ) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a href="/preceptor/reincorporaciones" class="self-center text-sm underline">Limpiar</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></form> `);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert" class="text-sm text-red-700">${escape_html(form.error)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="text-sm text-green-800">${escape_html(form.ok)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		const each_array = ensure_array_like(data.lista);
		if (each_array.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let r = each_array[$$index];
				$$renderer.push(`<article class="card space-y-2"><div class="flex flex-wrap gap-2 items-start justify-between"><div><h3 class="font-semibold">${escape_html(r.alumnoNombre)}</h3> <p class="text-sm text-gray-600">${escape_html(r.cursoNombre)} · ${escape_html(r.fechaReincorporacion)}</p></div> `);
				if (!r.cursoMoodleId) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="text-sm text-gray-600">Registro histórico</span>`);
				} else if (r.autorizadoPor && r.resolucion) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<span class="rounded-lg px-2 py-1 text-xs text-green-900 bg-green-50">Confirmada por Dirección</span>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<span class="rounded-lg px-2 py-1 text-xs text-amber-900 bg-amber-50">Pendiente de Dirección</span>`);
				}
				$$renderer.push(`<!--]--></div> `);
				if (r.linkedFaltaId) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm">Falta vinculada #${escape_html(r.linkedFaltaId)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.observaciones) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm whitespace-pre-wrap">${escape_html(r.observaciones)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.documentoUrl) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", r.documentoUrl)} target="_blank" rel="noopener noreferrer" class="text-sm underline">Ver respaldo interno ↗</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (r.resolucion) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm">Referencia de Dirección · ${escape_html(r.resolucion)}</p>`);
				} else if (data.puedeAutorizar && r.cursoMoodleId && !r.autorizadoPor) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<details><summary class="text-sm font-semibold cursor-pointer">Registrar decisión de Dirección</summary> <form method="POST" action="?/autorizar" class="mt-3 space-y-2"><input type="hidden" name="id"${attr("value", r.id)}/> <label class="form-label"${attr("for", `res-${stringify(r.id)}`)}>Referencia del acta o resolución de Dirección</label> <input class="form-input"${attr("id", `res-${stringify(r.id)}`)} name="resolucion" maxlength="200" required="" placeholder="Número y fecha del documento"/> <button type="submit" class="btn-primary text-sm">Confirmar reincorporación de ${escape_html(r.alumnoNombre)}</button></form></details>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></article>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push(`<p class="card text-center text-sm text-gray-600">No hay solicitudes para mostrar en esta página.</p>`);
		}
		$$renderer.push(`<!--]--> `);
		if (data.page > 1 || data.hayMas) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<nav class="flex gap-3 justify-center text-sm">`);
			if (data.page > 1) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a class="underline"${attr("href", pagina(data.page - 1))}>← Anterior</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <span>Página ${escape_html(data.page)}</span> `);
			if (data.hayMas) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a class="underline"${attr("href", pagina(data.page + 1))}>Siguiente →</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></nav>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-M1tqyFfL.js.map
