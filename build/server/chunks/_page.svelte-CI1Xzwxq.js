import { R as head, W as ensure_array_like, S as attr, V as escape_html, T as attr_class, K as derived } from './dev-A6DtAQtt.js';
import { I as IconoLegajo } from './IconoLegajo-Xro07Roh.js';

//#region src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const roles = derived(() => data.usuario?.roles ?? []);
		const tiene = (...lista) => roles().some((r) => lista.includes(r));
		const gestion = derived(() => tiene("admin", "preceptor", "directivo"));
		const gabinete = derived(() => tiene("admin", "gabinete"));
		const equipo = derived(() => gabinete() || gestion() || tiene("docente"));
		const grupos = derived(() => [{
			titulo: "Enseñanza y seguimiento",
			accesos: [
				{
					icono: "trayectoria",
					titulo: "Trayectoria entre materias",
					texto: "Detectá qué objetivos necesitan refuerzo y prepará el informe para la reunión.",
					href: "/gabinete/por-materia",
					ok: gabinete()
				},
				{
					icono: "aula",
					titulo: "Aula en Legajo",
					texto: "Evaluá el oral con la rúbrica y enviá la nota a Moodle una sola vez.",
					href: "/aula/oral",
					ok: data.aulaOralDisponible
				},
				{
					icono: "apoyo",
					titulo: "Laboratorio de apoyos",
					texto: "Adaptá la actividad con pasos y audio. Revisá los acuerdos de cada estudiante.",
					href: "/laboratorio/apoyos",
					ok: data.apoyosDisponibles
				},
				{
					icono: "grupos",
					titulo: "Agrupamientos",
					texto: "Recogé preferencias y organizá equipos de trabajo para tu clase.",
					href: "/agrupamientos",
					ok: equipo()
				},
				{
					icono: "cursos",
					titulo: "Oral y cuestionario",
					texto: "Contrastá la rúbrica de Ciencias con los intentos de Moodle por objetivo.",
					href: "/gabinete/aula-ciencias",
					ok: data.objetivosDisponibles
				},
				{
					icono: "gabinete",
					titulo: "Gabinete",
					texto: "Coordiná derivaciones, intervenciones e informes del equipo.",
					href: "/gabinete",
					ok: gabinete()
				}
			]
		}, {
			titulo: "Gestión del colegio",
			accesos: [
				{
					icono: "preceptor",
					titulo: "Preceptoría",
					texto: "Asistencia, convivencia, libro de firmas, reincorporaciones, viajes e informes familiares.",
					href: "/preceptor",
					ok: gestion()
				},
				{
					icono: "escuela",
					titulo: "Institucional",
					texto: "Organizá efemérides, salidas y autorizaciones de las familias.",
					href: "/institucional",
					ok: gestion()
				},
				{
					icono: "config",
					titulo: "Configuración",
					texto: "Administrá usuarios, permisos, cursos y conexión a Moodle.",
					href: "/admin",
					ok: tiene("admin")
				}
			]
		}].map((g) => ({
			...g,
			accesos: g.accesos.filter((a) => a.ok)
		})).filter((g) => g.accesos.length));
		const rapidos = derived(() => [
			{
				titulo: "Cursos",
				href: "/cursos",
				ok: true
			},
			{
				titulo: "Nueva observación",
				href: "/observaciones/nueva",
				ok: equipo()
			},
			{
				titulo: "Historial",
				href: "/observaciones/historial",
				ok: true
			},
			{
				titulo: "Derivar al gabinete",
				href: "/derivar",
				ok: equipo()
			},
			{
				titulo: "Modo pizarra",
				href: "/pizarra",
				ok: equipo()
			}
		].filter((a) => a.ok));
		head("1uha8ag", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Inicio · ${escape_html(data.institucion.app)}</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-5"><header class="portada relative isolate overflow-hidden rounded-2xl px-5 py-6 text-white sm:px-7 svelte-1uha8ag"><svg class="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-2/5 opacity-50" viewBox="0 0 380 150" fill="none" aria-hidden="true" preserveAspectRatio="xMaxYMid slice"><!--[-->`);
		const each_array = ensure_array_like(Array(20));
		for (let i = 0, $$length = each_array.length; i < $$length; i++) {
			each_array[i];
			$$renderer.push(`<path stroke="#eacbe3" stroke-width="1.15"${attr("d", "M" + (16 + i * 11) + " 174 q90 -249 188 -90 t202 -97")}></path>`);
		}
		$$renderer.push(`<!--]--></svg> <p class="text-xs font-semibold uppercase tracking-[.16em] text-indigo-100">Alere · Campus de demostración</p> <h1 class="mt-1.5 font-serif text-3xl sm:text-4xl">${escape_html(equipo() ? "Panel del equipo escolar" : "Mi colegio")}</h1> <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"><span class="inline-flex items-center gap-2"><i${attr_class("h-2 w-2 rounded-full " + (data.moodleDisponible ? "bg-emerald-300" : "bg-amber-300"), "svelte-1uha8ag")}></i> ${escape_html(data.moodleDisponible ? "Moodle conectado" : "Revisar conexión a Moodle")}</span> `);
		if (data.totalCursos !== null) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span>·</span> ${escape_html(data.totalCursos)} ${escape_html(data.totalCursos === 1 ? "curso" : "cursos")}`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <span>·</span> Datos ficticios</div></header> <nav aria-label="Acciones rápidas" class="flex flex-wrap gap-x-2 gap-y-2"><!--[-->`);
		const each_array_1 = ensure_array_like(rapidos());
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let a = each_array_1[$$index_1];
			$$renderer.push(`<a${attr("href", a.href)} class="rounded-full border border-indigo-200 bg-white px-4 py-2.5 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100">${escape_html(a.titulo)}</a>`);
		}
		$$renderer.push(`<!--]--></nav> <!--[-->`);
		const each_array_2 = ensure_array_like(grupos());
		for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
			let grupo = each_array_2[$$index_3];
			$$renderer.push(`<section><h2 class="mb-3 text-lg font-semibold tracking-tight text-gray-900">${escape_html(grupo.titulo)}</h2> <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><!--[-->`);
			const each_array_3 = ensure_array_like(grupo.accesos);
			for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
				let a = each_array_3[$$index_2];
				$$renderer.push(`<a${attr("href", a.href)} class="modulo group rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-indigo-400 svelte-1uha8ag"><div class="flex items-center justify-between text-indigo-600"><span class="grid h-9 w-9 place-items-center rounded-xl bg-indigo-100">`);
				IconoLegajo($$renderer, {
					nombre: a.icono,
					size: 21
				});
				$$renderer.push(`<!----></span> <span class="opacity-60 transition-transform group-hover:translate-x-1">`);
				IconoLegajo($$renderer, {
					nombre: "flecha",
					size: 17
				});
				$$renderer.push(`<!----></span></div> <h3 class="mt-2.5 font-semibold text-indigo-900">${escape_html(a.titulo)}</h3> <p class="mt-1 text-sm leading-5 text-gray-600">${escape_html(a.texto)}</p></a>`);
			}
			$$renderer.push(`<!--]--></div></section>`);
		}
		$$renderer.push(`<!--]--> `);
		if (equipo() && !tiene("admin")) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm text-gray-600">Ves los módulos habilitados para tu cuenta. Para recorrer toda la demo, salí e ingresá con la cuenta de Administración.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-CI1Xzwxq.js.map
