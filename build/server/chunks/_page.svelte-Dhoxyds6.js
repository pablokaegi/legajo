import { R as head, S as attr, V as escape_html, W as ensure_array_like } from './dev-A6DtAQtt.js';
import { a as afterNavigate, r as replaceState } from './client-AK5ncz2a.js';
import './internal-Ch8SqBBQ.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/responder-agrupacion/[token]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let clave = "";
		let listo = false;
		let recibido = false;
		let ocupado = false;
		let aviso = "";
		const opciones = [
			{
				id: "funciono",
				texto: "Sí, me ayudó"
			},
			{
				id: "regular",
				texto: "En parte"
			},
			{
				id: "no_funciono",
				texto: "No me ayudó"
			}
		];
		afterNavigate(() => {
			const valor = window.location.hash.slice(1);
			if (valor || !listo) {
				clave = data.habilitado && /^[a-f0-9]{64}$/.test(valor) ? valor : "";
				recibido = false;
				aviso = "";
			}
			listo = true;
			if (valor) replaceState();
		});
		head("5yayw1", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Encuesta de cierre · ${escape_html(data.institucion.nombre)}</title>`);
			});
			$$renderer.push(`<meta name="robots" content="noindex,nofollow,noarchive"/> <meta name="referrer" content="same-origin"/>`);
		});
		$$renderer.push(`<main class="min-h-screen px-4 py-8 bg-stone-50"${attr("data-marca", data.institucion.alere ? "alere" : void 0)}><section class="max-w-lg mx-auto rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm"><header class="bg-indigo-800 text-white p-5"><p class="text-sm">${escape_html(data.institucion.nombre)}</p> <h1 class="text-xl font-semibold">Encuesta de cierre</h1></header> <div class="p-5 space-y-4">`);
		if (recibido) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="font-semibold text-green-800">Recibimos tu respuesta. Gracias por participar.</p> <p>Esta encuesta ya está cerrada para vos.</p>`);
		} else if (!listo) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p>Abrí el enlace personal con JavaScript habilitado.</p>`);
		} else if (!clave) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p>${escape_html(aviso || "Abrí el enlace completo que te envió la escuela. Si sigue sin funcionar, pedí uno nuevo.")}</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="text-sm">Este enlace es personal. Si lo recibiste por error, no lo uses ni lo reenvíes.</p> <p class="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">Tu respuesta queda asociada a tu nombre. Solo pueden verla el gabinete y administración. `);
			if (data.institucion.alere) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`En esta demo usá únicamente datos inventados.`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p> <!---->`);
			{
				$$renderer.push(`<form method="POST" class="space-y-4"><fieldset class="space-y-2"${attr("disabled", ocupado, true)}><legend class="font-semibold mb-2">¿Te ayudó a trabajar en clase el lugar o grupo que te tocó?</legend> <!--[-->`);
				const each_array = ensure_array_like(opciones);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let o = each_array[$$index];
					$$renderer.push(`<label class="flex gap-3 items-center border border-indigo-200 rounded-xl p-3 cursor-pointer has-checked:bg-indigo-50"><input type="radio" class="size-5 accent-indigo-700" name="respuesta"${attr("value", o.id)} required=""/> ${escape_html(o.texto)}</label>`);
				}
				$$renderer.push(`<!--]--></fieldset> <label class="block text-sm font-medium">¿Qué mantendrías o cambiarías? (Opcional) <textarea name="comentario" class="form-input mt-2" rows="4" maxlength="500" placeholder="Contá tu experiencia sin nombrar a otras personas."${attr("disabled", ocupado, true)}></textarea></label> `);
				if (aviso) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-red-800" role="alert">${escape_html(aviso)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <p class="text-sm text-gray-600">Revisá tu respuesta. Solo podés enviarla una vez.</p> <button class="btn-primary"${attr("disabled", ocupado, true)}>${escape_html("Enviar respuesta")}</button></form>`);
			}
			$$renderer.push(`<!---->`);
		}
		$$renderer.push(`<!--]--></div></section></main>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Dhoxyds6.js.map
