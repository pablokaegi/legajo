import { R as head, V as escape_html, S as attr, W as ensure_array_like, T as attr_class, U as stringify, K as derived } from './dev-A6DtAQtt.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/preceptor/faltas/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const TIPO_LABEL = {
			ausente: "Ausente",
			retraso: "Retraso",
			salida_anticipada: "Salida anticipada",
			otra: "Otra"
		};
		const TIPO_COLOR = {
			ausente: "bg-red-100 text-red-700",
			retraso: "bg-yellow-100 text-yellow-700",
			salida_anticipada: "bg-orange-100 text-orange-700",
			otra: "bg-gray-100 text-gray-700"
		};
		let busqueda = "";
		let listaFiltrada = derived(() => {
			const q = busqueda.trim().toLowerCase();
			if (!q) return data.lista;
			return data.lista.filter((f) => f.cursoNombre.toLowerCase().includes(q) || f.alumnos.some((a) => a.alumnoNombre.toLowerCase().includes(q)));
		});
		function buildPageUrl(p) {
			const params = new URLSearchParams();
			if (data.cursoQ) params.set("curso", data.cursoQ);
			if (data.alumnoQ) params.set("alumno", data.alumnoQ);
			if (p > 1) params.set("page", String(p));
			return `?${params.toString()}`;
		}
		head("4ecer9", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Faltas — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex items-center justify-between"><h2 class="text-lg font-bold text-gray-900">Faltas</h2> <a href="/preceptor/faltas/nueva" class="btn-primary text-sm">+ Nueva falta</a></div> <p class="text-sm text-gray-600">Solo se incluyen en los informes familiares las faltas públicas que hayan sido confirmadas. Confirmar un registro nunca cambia su visibilidad.</p> `);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert" class="text-sm text-red-700">${escape_html(form.error)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="text-sm text-green-800">${escape_html(form.ok)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span> <input type="text"${attr("value", busqueda)} placeholder="Buscar alumno o curso en esta página" class="form-input pl-9 w-full text-sm"/> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.lista.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="card text-center py-10"><p class="text-3xl mb-2">📅</p> <p class="text-gray-500 text-sm">No hay faltas registradas.</p> <a href="/preceptor/faltas/nueva" class="mt-3 inline-block text-sm text-indigo-600 hover:underline">Registrar la primera</a></div>`);
		} else if (listaFiltrada().length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="card text-center py-8"><p class="text-2xl mb-2">🔍</p> <p class="text-gray-500 text-sm">No hay faltas que coincidan con "<strong>${escape_html(busqueda)}</strong>".</p> <button class="mt-2 text-sm text-indigo-600 hover:underline">Ver todas</button></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="space-y-2"><!--[-->`);
			const each_array = ensure_array_like(listaFiltrada());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let falta = each_array[$$index];
				$$renderer.push(`<div class="card space-y-1"><div class="flex items-center justify-between gap-2"><span class="text-sm font-semibold text-gray-800">${escape_html(falta.cursoNombre)}</span> <span${attr_class(`text-xs px-2 py-0.5 rounded-full ${stringify(TIPO_COLOR[falta.tipo] ?? "bg-gray-100 text-gray-700")}`)}>${escape_html(TIPO_LABEL[falta.tipo] ?? falta.tipo)}</span></div> `);
				if (falta.alumnos && falta.alumnos.length > 0) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-xs text-gray-600">👤 ${escape_html(falta.alumnos.map((a) => a.alumnoNombre + (a.historico ? " (nombre al registrar)" : "")).join(", "))}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <p class="text-xs text-gray-500">📅 ${escape_html(falta.fecha)} · ${escape_html(falta.visibilidad === "interna" ? "🔒 Interna" : "🌐 Pública")}</p> `);
				if (falta.descripcion) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-xs text-gray-600 truncate">${escape_html(falta.descripcion)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <p class="text-sm text-gray-700">Registro #${escape_html(falta.id)} · ${escape_html(falta.estado)}</p> `);
				if (falta.estado === "registrada" && falta.vigente) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<form method="POST" action="?/confirmar"><input type="hidden" name="id"${attr("value", falta.id)}/> <button type="submit" class="btn-primary text-sm">Confirmar ${escape_html(falta.visibilidad === "publica" ? "falta pública" : "falta interna")} · ${escape_html(falta.alumnos.length)} ${escape_html(falta.alumnos.length === 1 ? "estudiante" : "estudiantes")}</button></form>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--> `);
		if (data.page > 1 || data.hayMas) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="flex gap-2 justify-center pt-2">`);
			if (data.page > 1) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a${attr("href", buildPageUrl(data.page - 1))} class="text-sm text-indigo-600 hover:underline">← Anterior</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <span class="text-sm text-gray-500">Página ${escape_html(data.page)}</span> `);
			if (data.hayMas) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a${attr("href", buildPageUrl(data.page + 1))} class="text-sm text-indigo-600 hover:underline">Siguiente →</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Cz0g3OTq.js.map
