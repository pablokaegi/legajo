import { R as head, V as escape_html, W as ensure_array_like, S as attr } from './dev-CzbBizsw.js';
import { I as IconoLegajo } from './IconoLegajo-dnJsITSz.js';

//#region src/routes/admin/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const ROL_LABEL = {
			admin: "Administrador",
			directivo: "Director/a",
			preceptor: "Preceptor/a",
			docente: "Docente",
			padre: "Familia",
			gabinete: "Gabinete psicopedagógico"
		};
		const accesos = [
			{
				href: "/admin/usuarios",
				icon: "grupos",
				titulo: "Usuarios y permisos",
				desc: "Crear cuentas y asignar cursos a docentes, preceptores y gabinete."
			},
			{
				href: "/admin/status",
				icon: "enlace",
				titulo: "Conexión a Moodle",
				desc: "Comprobar el acceso a matrícula, calificaciones y servicios del campus."
			},
			{
				href: "/admin/actividad",
				icon: "historial",
				titulo: "Actividad reciente",
				desc: "Consultar las acciones registradas, sus responsables y fechas."
			},
			{
				href: "/admin/conectados",
				icon: "grupos",
				titulo: "Últimos conectados",
				desc: "Sesiones recientes de los usuarios."
			}
		];
		head("1jef3w8", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Configuración — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="grid grid-cols-3 gap-2"><div class="card text-center"><p class="text-2xl font-bold text-indigo-700">${escape_html(data.totalUsuarios)}</p> <p class="text-xs text-gray-500">Usuarios</p></div> <div class="card text-center"><p class="text-2xl font-bold text-green-600">${escape_html(data.usuariosActivos)}</p> <p class="text-xs text-gray-500">Activos</p></div> <div class="card text-center"><p class="text-2xl font-bold text-blue-600">${escape_html(data.sesionesActivas)}</p> <p class="text-xs text-gray-500">Sesiones activas</p></div></div> <div class="card space-y-2"><p class="text-sm font-semibold text-gray-800">Cuentas por rol</p> <p class="text-xs text-gray-600">Los totales incluyen cada cuenta una sola vez por rol, aunque tenga varios cursos.</p> `);
		if (Object.keys(data.porRol).length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm text-gray-500">No hay roles asignados todavía.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="space-y-1"><!--[-->`);
			const each_array = ensure_array_like(Object.entries(data.porRol));
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let [rol, cant] = each_array[$$index];
				$$renderer.push(`<div class="flex items-center justify-between text-sm"><span class="text-gray-700">${escape_html(ROL_LABEL[rol] ?? rol)}</span> <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">${escape_html(cant)}</span></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div> <div class="space-y-2"><!--[-->`);
		const each_array_1 = ensure_array_like(accesos);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let a = each_array_1[$$index_1];
			$$renderer.push(`<a${attr("href", a.href)} class="card hover:border-indigo-300 transition-colors flex items-center gap-3"><span class="rounded-xl bg-indigo-100 p-3 text-indigo-800">`);
			IconoLegajo($$renderer, {
				nombre: a.icon,
				size: 22
			});
			$$renderer.push(`<!----></span> <div class="min-w-0"><p class="text-sm font-semibold text-gray-800">${escape_html(a.titulo)}</p> <p class="text-xs text-gray-500">${escape_html(a.desc)}</p></div></a>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DsNW3H1x.js.map
