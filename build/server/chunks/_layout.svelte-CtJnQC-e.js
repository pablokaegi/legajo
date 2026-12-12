import { R as head, S as attr, T as attr_class, U as stringify, V as escape_html, W as ensure_array_like, K as derived } from './dev-A6DtAQtt.js';
import { a as afterNavigate } from './client-MM_a4Frd.js';
import { p as page } from './state-B1-DNxuA.js';
import { I as IconoLegajo } from './IconoLegajo-Xro07Roh.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, children } = $$props;
		let abierto = false;
		afterNavigate(() => {
			abierto = false;
		});
		const roles = derived(() => data.usuario?.roles ?? []);
		const tiene = (...lista) => roles().some((r) => lista.includes(r));
		const staff = derived(() => tiene("admin", "docente", "preceptor", "directivo", "gabinete"));
		const gestion = derived(() => tiene("admin", "directivo", "preceptor"));
		const amplia = derived(() => [
			"/aula/oral",
			"/gabinete/aula-ciencias",
			"/gabinete/por-materia",
			"/laboratorio/apoyos",
			"/preceptor"
		].some((ruta) => page.url.pathname.startsWith(ruta)) || /^\/cursos\/\d+\/(clase|promedio|evaluaciones)\/?$/.test(page.url.pathname) || /^\/agrupamientos\/(?:\d+\/)?scrum\/?$/.test(page.url.pathname));
		const navItems = derived(() => [
			{
				href: "/",
				label: "Inicio",
				icon: "inicio",
				ok: true
			},
			{
				href: "/cursos",
				label: "Cursos",
				icon: "cursos",
				ok: true
			},
			{
				href: "/observaciones/nueva",
				label: "Observación",
				icon: "agregar",
				ok: staff()
			},
			{
				href: "/observaciones/historial",
				label: "Historial",
				icon: "historial",
				ok: true
			},
			{
				href: "/agrupamientos",
				label: "Agrupamientos",
				icon: "grupos",
				ok: staff()
			},
			{
				href: "/pizarra",
				label: "Pizarra",
				icon: "pizarra",
				ok: staff()
			},
			{
				href: "/gabinete",
				label: "Gabinete",
				icon: "gabinete",
				ok: tiene("admin", "gabinete")
			},
			{
				href: "/preceptor",
				label: "Preceptor",
				icon: "preceptor",
				ok: gestion()
			},
			{
				href: "/institucional",
				label: "Institucional",
				icon: "escuela",
				ok: gestion()
			},
			{
				href: "/admin",
				label: "Configuración",
				icon: "config",
				ok: tiene("admin")
			}
		].filter((i) => i.ok));
		function activo(ruta) {
			return ruta === "/" ? page.url.pathname === "/" : page.url.pathname.startsWith(ruta);
		}
		head("12qhfyh", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(data.institucion.app)}</title>`);
			});
			$$renderer.push(`<link rel="icon"${attr("href", data.institucion.icono)} type="image/png"/> <link rel="apple-touch-icon"${attr("href", data.institucion.icono)}/> <meta name="theme-color"${attr("content", data.institucion.color)}/> <link rel="manifest"${attr("href", data.institucion.manifiesto)}/>`);
		});
		if (data.usuario && !/^\/(autorizar|votar|responder-agrupacion|pizarra|agrupamientos\/\d+\/votar)(\/|$)/.test(page.url.pathname)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="min-h-screen bg-gray-50 flex flex-col"${attr("data-marca", data.institucion.alere ? "alere" : void 0)}><header class="print:hidden bg-indigo-600 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-md"><div class="flex items-center gap-3"><button type="button"${attr_class(`rounded p-2 hover:bg-white/15 ${stringify(amplia() ? "" : "lg:hidden")}`)} aria-label="Menú de Legajo"${attr("aria-expanded", abierto)}>`);
			IconoLegajo($$renderer, { nombre: "menu" });
			$$renderer.push(`<!----></button> <a href="/"${attr("aria-label", data.institucion.app + " · Inicio")} class="flex items-center gap-2"><img${attr("src", data.institucion.logo)}${attr("alt", data.institucion.sigla)} class="h-8 w-auto" onerror="this.__e=event"/> <span class="font-bold text-lg tracking-tight hidden sm:inline">Legajo</span></a></div> <div class="flex items-center gap-3"><span class="text-sm opacity-90 hidden sm:block">${escape_html(data.usuario.nombre)}</span> <form method="POST" action="/auth?/logout"><button type="submit" class="text-sm bg-indigo-700 hover:bg-indigo-800 px-3 py-1 rounded-lg transition-colors">Salir</button></form></div></header> <div${attr_class("mx-auto w-full flex-1 " + (amplia() ? "" : "lg:flex"))}><nav aria-label="Módulos de Legajo"${attr_class("print:hidden border-gray-200 bg-white p-3 " + (abierto ? "block border-b " : "hidden ") + (amplia() ? "" : "lg:block lg:w-52 lg:shrink-0 lg:border-r"))}><div${attr_class("grid gap-1 grid-cols-2 sm:grid-cols-3 " + (amplia() ? "lg:grid-cols-5" : "lg:sticky lg:top-20 lg:grid-cols-1"))}><!--[-->`);
			const each_array = ensure_array_like(navItems());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let item = each_array[$$index];
				$$renderer.push(`<a${attr("href", item.href)}${attr("aria-current", activo(item.href) ? "page" : void 0)}${attr_class("flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium lg:px-3 " + (activo(item.href) ? "bg-indigo-100 text-indigo-800" : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-800"))}>`);
				IconoLegajo($$renderer, {
					nombre: item.icon,
					size: 18
				});
				$$renderer.push(`<!----> ${escape_html(item.label)}</a>`);
			}
			$$renderer.push(`<!--]--></div></nav> <main${attr_class("mx-auto w-full min-w-0 px-4 py-5 print:max-w-none print:p-0 " + (amplia() ? "max-w-7xl" : page.url.pathname === "/" ? "max-w-6xl lg:px-8" : "max-w-3xl"))}>`);
			children($$renderer);
			$$renderer.push(`<!----></main></div></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="min-h-screen bg-gray-50"${attr("data-marca", data.institucion.alere ? "alere" : void 0)}>`);
			children($$renderer);
			$$renderer.push(`<!----></div>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}

export { _layout as default };
//# sourceMappingURL=_layout.svelte-CtJnQC-e.js.map
