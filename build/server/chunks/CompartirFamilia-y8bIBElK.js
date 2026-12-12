import { S as attr, V as escape_html } from './dev-CzbBizsw.js';

//#region src/lib/components/CompartirFamilia.svelte
function CompartirFamilia($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { texto, titulo, destino = "" } = $$props;
		let abierto = false;
		let pendiente = false;
		$$renderer.push(`<div class="envio print:hidden svelte-1rrqyaa"><button class="abrir svelte-1rrqyaa" type="button"${attr("aria-expanded", abierto)}${attr("disabled", !texto.trim() || pendiente, true)}>${escape_html("Compartir con la familia · WhatsApp")}</button> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { CompartirFamilia as C };
//# sourceMappingURL=CompartirFamilia-y8bIBElK.js.map
