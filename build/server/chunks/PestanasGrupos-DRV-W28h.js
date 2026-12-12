import { S as attr, V as escape_html, K as derived } from './dev-A6DtAQtt.js';

//#region src/lib/components/PestanasGrupos.svelte
function PestanasGrupos($$renderer, $$props) {
	let { id, scrum } = $$props;
	const raiz = derived(() => id ? "/agrupamientos/" + id : "/agrupamientos");
	$$renderer.push(`<nav aria-label="Trabajo en el aula" class="pestanas print:hidden svelte-1xqv4dv"><a${attr("href", raiz())}${attr("aria-current", !scrum ? "page" : void 0)} class="svelte-1xqv4dv">${escape_html(id ? "Equipos" : "Agrupamientos")}</a> <a${attr("href", raiz() + "/scrum")}${attr("aria-current", scrum ? "page" : void 0)} class="svelte-1xqv4dv">Scrum en el aula</a></nav>`);
}

export { PestanasGrupos as P };
//# sourceMappingURL=PestanasGrupos-DRV-W28h.js.map
