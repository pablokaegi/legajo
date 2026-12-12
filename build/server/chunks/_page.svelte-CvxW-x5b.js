import { R as head, V as escape_html, S as attr, U as stringify, W as ensure_array_like, a9 as spread_props, K as derived } from './dev-A6DtAQtt.js';
import { p as page } from './state-B1-DNxuA.js';
import { K as KioskoVotacion } from './KioskoVotacion-BKGNM3YZ.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/agrupamientos/[id]/votar/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const panel = derived(() => "/agrupamientos/" + data.sesionId);
		let copia = "";
		let manual = "";
		let enEncuesta = false;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			head("a9ly07", $$renderer, ($$renderer) => {
				$$renderer.title(($$renderer) => {
					$$renderer.push(`<title>Votación — ${escape_html(data.kiosko.titulo)}</title>`);
				});
			});
			$$renderer.push(`<div class="mx-auto max-w-xl space-y-4">`);
			if (!enEncuesta) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex flex-wrap justify-between gap-2 text-sm text-indigo-700"><a${attr("href", panel())} class="py-2 hover:underline">← Volver al panel</a> `);
				if (data.distribucion) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", `${stringify(panel())}/votar`)} class="py-2 hover:underline">Abrir kiosco supervisado</a>`);
				} else if (data.conToken) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<a href="?enlaces=1#enlaces" data-sveltekit-preload-data="off" class="py-2 font-semibold hover:underline">Repartir enlaces</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.distribucion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section id="enlaces" class="card space-y-4"><div><p class="text-xs font-medium text-indigo-700">${escape_html(data.kiosko.cursoNombre)} · ${escape_html(data.kiosko.titulo)}</p> <h1 class="mt-1 text-xl font-bold text-gray-900">Enlaces individuales</h1> <p class="mt-2 text-sm text-gray-700">Entregá cada enlace en privado al estudiante indicado. Quien tenga su enlace podrá votar en su nombre una sola vez. No compartas esta lista ni la proyectes en clase.</p></div> `);
				const each_array = ensure_array_like(data.enlaces);
				if (each_array.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let alumno = each_array[$$index];
						$$renderer.push(`<div class="flex flex-wrap items-center justify-between gap-2 border-t pt-3"><span class="text-sm font-semibold text-gray-900">${escape_html(alumno.nombre)}</span> `);
						if (alumno.enlace) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<button type="button" class="btn-secondary text-sm"${attr("aria-label", `Copiar enlace de ${stringify(alumno.nombre)}`)}>${escape_html(copia === alumno.enlace ? "✓ Copiado" : "Copiar enlace")}</button> `);
							if (manual === alumno.enlace) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<input readonly=""${attr("aria-label", `Enlace individual de ${stringify(alumno.nombre)}`)} class="form-input w-full"${attr("value", page.url.origin + alumno.enlace)}/>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<span class="text-xs text-amber-800">Falta configurar la firma de los enlaces.</span>`);
						}
						$$renderer.push(`<!--]--></div>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<p class="text-sm text-gray-600">No hay estudiantes pendientes con matrícula activa.</p>`);
				}
				$$renderer.push(`<!--]--></section>`);
			} else {
				$$renderer.push("<!--[-1-->");
				if (!enEncuesta && !data.kiosko.cerrada) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm text-gray-600">Kiosco supervisado. Seleccioná al estudiante y acompañá la votación porque tu cuenta docente sigue abierta. Para votar desde celulares, activá los enlaces individuales en el panel.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <!---->`);
				KioskoVotacion($$renderer, spread_props([data.kiosko, {
					action: "?/votar",
					form,
					get enEncuesta() {
						return enEncuesta;
					},
					set enEncuesta($$value) {
						enEncuesta = $$value;
						$$settled = false;
					}
				}]));
				$$renderer.push(`<!---->`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-CvxW-x5b.js.map
