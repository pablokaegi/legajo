import { R as head, S as attr, V as escape_html, K as derived } from './dev-CzbBizsw.js';
import { E as EncabezadoInforme } from './EncabezadoInforme-msLHZ-uZ.js';
import { C as CompartirFamilia } from './CompartirFamilia-y8bIBElK.js';
import { m as mensajeFamiliar } from './comunicacion-Bo1pW2XD.js';
import { F as FichaPreceptor } from './FichaPreceptor-DfFav-Ze.js';
import './state-CtH2HOUr.js';
import './client-BbVAI6Gp.js';
import './internal-DqDgbs2-.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/preceptor/familias/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const inicial = () => ({
			asistencia: true,
			convivencia: false,
			reincorporacion: false,
			entrevista: false
		});
		let incluir = inicial();
		const mensaje = derived(() => data.informe ? mensajeFamiliar(data.informe) : "");
		head("wif882", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Informe individual para la familia · Preceptoría</title>`);
			});
		});
		$$renderer.push(`<section class="space-y-4"><div class="print:hidden"><h1 class="text-xl font-bold">Informe para la familia</h1> <p class="text-sm text-gray-600">Seleccioná un curso y un estudiante. Las notas internas, los motivos y el texto de las actas quedan fuera del mensaje.</p></div> `);
		FichaPreceptor($$renderer, {
			ficha: data.ficha,
			mes: data.mes,
			hasta: data.hasta
		});
		$$renderer.push(`<!----> `);
		if (data.informe && data.ficha.alumno && data.ficha.curso) {
			$$renderer.push("<!--[0-->");
			const alumno = data.ficha.alumno;
			const ficha = "?curso=" + data.ficha.curso.id + "&alumno=" + alumno.id;
			$$renderer.push(`<!---->`);
			$$renderer.push(`<div class="grid items-start gap-4 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)] print:block"><div class="card space-y-3 print:hidden"><h2 class="font-semibold">Qué incluir</h2> <label class="svelte-wif882"><input type="checkbox"${attr("checked", incluir.asistencia, true)} class="svelte-wif882"/> Asistencia pública confirmada</label> <label class="svelte-wif882"><input type="checkbox"${attr("disabled", !data.informe.amonestaciones, true)}${attr("checked", incluir.convivencia, true)} class="svelte-wif882"/> Aviso de amonestaciones (${escape_html(data.informe.amonestaciones)})</label> <label class="svelte-wif882"><input type="checkbox"${attr("disabled", !data.informe.reincorporaciones.length, true)}${attr("checked", incluir.reincorporacion, true)} class="svelte-wif882"/> Reincorporaciones autorizadas (${escape_html(data.informe.reincorporaciones.length)})</label> <label class="svelte-wif882"><input type="checkbox"${attr("checked", incluir.entrevista, true)} class="svelte-wif882"/> Invitar a revisar un acta en persona</label> <a class="block py-2 text-sm underline"${attr("href", "/preceptor/libro" + ficha)}>Ver libro y firmas</a> <a class="block py-2 text-sm underline"${attr("href", "/preceptor/legajo/" + alumno.id + "?curso=" + data.ficha.curso.id)}>Volver al legajo individual</a></div> <article class="card space-y-4">`);
			EncabezadoInforme($$renderer, {
				titulo: "Informe de Preceptoría",
				subtitulo: alumno.nombre
			});
			$$renderer.push(`<!----> `);
			if (mensaje()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="whitespace-pre-line text-sm leading-6">${escape_html(mensaje())}</p> <p class="text-xs text-gray-600 print:hidden">El nombre del estudiante figura en el encabezado para imprimir. El mensaje de WhatsApp lo omite.</p> `);
				CompartirFamilia($$renderer, {
					titulo: "Informe de Preceptoría",
					destino: alumno.nombre,
					texto: mensaje()
				});
				$$renderer.push(`<!----> <button type="button" class="btn-secondary print:hidden">Imprimir informe o guardar PDF</button>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p role="status">Seleccioná al menos una sección para preparar el informe.</p>`);
			}
			$$renderer.push(`<!--]--></article></div>`);
			$$renderer.push(`<!---->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-ZZq8Vjv8.js.map
