import { R as head, V as escape_html, S as attr, W as ensure_array_like, T as attr_class, U as stringify, K as derived } from './dev-CzbBizsw.js';
import './client-DiG4Ap8h.js';
import './internal-YqZRpoej.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/admin/usuarios/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const ROL_LABEL = {
			admin: "Admin",
			directivo: "Dirección",
			preceptor: "Preceptoría",
			docente: "Docente",
			gabinete: "Gabinete psicopedagógico",
			padre: "Familia"
		};
		const PATRON_PIN = "\\d{6,8}";
		let abierto = null;
		let mostrarAlta = false;
		let filtro = "";
		let lista = derived(() => (data.usuarios));
		head("11qi1t6", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Usuarios — Configuración</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-3">`);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">${escape_html(form.error)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">${escape_html(form.ok)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="flex items-center gap-2"><input type="search" aria-label="Buscar por nombre o email"${attr("value", filtro)} placeholder="Buscar por nombre o email…" class="form-input min-w-0 text-sm flex-1"/> <button class="btn-primary w-auto text-sm"${attr("aria-expanded", mostrarAlta)}>${escape_html("+ Nueva cuenta")}</button></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="space-y-2"><!--[-->`);
		const each_array_1 = ensure_array_like(lista());
		for (let $$index_5 = 0, $$length = each_array_1.length; $$index_5 < $$length; $$index_5++) {
			let u = each_array_1[$$index_5];
			$$renderer.push(`<div${attr_class(`card space-y-2 ${stringify(u.activo ? "" : "opacity-60")}`)}><div class="flex items-start justify-between gap-2"><div class="min-w-0"><p class="text-sm font-semibold text-gray-900 truncate">${escape_html(u.nombre)}${escape_html(u.id === data.yoId ? " (vos)" : "")}${escape_html(u.activo ? "" : " · desactivada")}</p> <p class="text-xs text-gray-500 truncate">${escape_html(u.email)}</p> <div class="flex flex-wrap gap-1 mt-1">`);
			const each_array_2 = ensure_array_like(u.roles);
			if (each_array_2.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
					let r = each_array_2[$$index_1];
					$$renderer.push(`<span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${escape_html(ROL_LABEL[r] ?? r)}</span>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<span class="text-[11px] text-gray-400">sin roles</span>`);
			}
			$$renderer.push(`<!--]--></div></div> <button${attr("aria-expanded", abierto === u.id)}${attr("aria-label", (abierto === u.id ? "Cerrar " : "Editar ") + u.nombre)} class="min-h-11 text-sm text-indigo-600 hover:underline flex-shrink-0">${escape_html(abierto === u.id ? "Cerrar" : "Editar")}</button></div> `);
			if (abierto === u.id) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<form method="POST" action="?/roles" class="border-t border-gray-100 pt-2 space-y-2"><input type="hidden" name="usuarioId"${attr("value", u.id)}/> <div class="flex flex-wrap gap-3"><!--[-->`);
				const each_array_3 = ensure_array_like(data.rolesDisponibles);
				for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
					let r = each_array_3[$$index_2];
					$$renderer.push(`<label class="flex items-center gap-1.5 text-sm text-gray-700"><input type="checkbox" name="rol"${attr("value", r)}${attr("checked", u.roles.includes(r), true)}/> ${escape_html(ROL_LABEL[r] ?? r)}</label>`);
				}
				$$renderer.push(`<!--]--></div> <button type="submit" class="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Guardar roles</button></form> <!--[-->`);
				const each_array_4 = ensure_array_like([
					"docente",
					"preceptor",
					"gabinete"
				]);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let rol = each_array_4[$$index_4];
					if (u.roles.includes(rol)) {
						$$renderer.push("<!--[0-->");
						const asignados = rol === "docente" ? u.cursosDocente : rol === "preceptor" ? u.cursosPreceptor : u.cursosGabinete;
						if (rol === "preceptor" && !asignados.length && !u.preceptorInstitucional) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<p class="text-sm font-semibold text-amber-800">Preceptoría pendiente de asignación de cursos.</p>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <form method="POST" action="?/cursos" class="border-t border-gray-100 pt-2 space-y-2"><input type="hidden" name="usuarioId"${attr("value", u.id)}/> <input type="hidden" name="rol"${attr("value", rol)}/> <p class="text-sm font-medium text-gray-800">Cursos de ${escape_html(ROL_LABEL[rol])}</p> `);
						if (data.cursos === null) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<p class="text-xs text-gray-600">Moodle no está disponible para consultar los cursos.</p>`);
						} else {
							$$renderer.push("<!--[-1-->");
							if (rol !== "docente") {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<label class="flex items-center gap-2 text-sm"><input type="checkbox" name="institucional" value="1"${attr("checked", rol === "gabinete" ? u.gabineteInstitucional : u.preceptorInstitucional, true)}/> Acceso institucional para ${escape_html(ROL_LABEL[rol])}</label> <p class="text-xs text-gray-600">Desmarcá el acceso institucional y seleccioná los cursos autorizados. `);
								if (rol === "gabinete") {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`Este alcance controla las evidencias pedagógicas por curso.`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></p>`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<p class="text-xs text-gray-600">Sin cursos seleccionados, este rol no da acceso a ningún curso.</p>`);
							}
							$$renderer.push(`<!--]--> <div class="max-h-40 overflow-y-auto space-y-1 rounded-lg border border-gray-200 p-2">`);
							const each_array_5 = ensure_array_like(data.cursos);
							if (each_array_5.length !== 0) {
								$$renderer.push("<!--[-->");
								for (let $$index_3 = 0, $$length = each_array_5.length; $$index_3 < $$length; $$index_3++) {
									let curso = each_array_5[$$index_3];
									$$renderer.push(`<label class="flex items-center gap-2 text-sm"><input type="checkbox" name="curso"${attr("value", curso.id)}${attr("checked", asignados.includes(curso.id), true)}/> ${escape_html(curso.nombre)}</label>`);
								}
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push(`<p class="text-xs text-gray-500">Moodle no devolvió cursos activos.</p>`);
							}
							$$renderer.push(`<!--]--></div> <button type="submit" class="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Guardar cursos</button>`);
						}
						$$renderer.push(`<!--]--></form>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]--> <form method="POST" action="?/pin" class="flex items-end gap-2"><input type="hidden" name="usuarioId"${attr("value", u.id)}/> <div class="flex-1"><label class="form-label"${attr("for", `pin-${stringify(u.id)}`)}>Nuevo PIN</label> <input${attr("id", `pin-${stringify(u.id)}`)} name="pin" type="password" inputmode="numeric"${attr("pattern", PATRON_PIN)} autocomplete="new-password" class="form-input text-sm" required=""/></div> <button type="submit" class="text-xs px-3 py-2 rounded-lg bg-gray-100 hover:bg-indigo-100">Cambiar PIN</button></form> `);
				if (u.id !== data.yoId) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<form method="POST" action="?/activo"><input type="hidden" name="usuarioId"${attr("value", u.id)}/> <input type="hidden" name="activo"${attr("value", u.activo ? "0" : "1")}/> <button type="submit"${attr_class(`text-xs ${stringify(u.activo ? "text-red-500" : "text-green-700")} hover:underline`)}>${escape_html(u.activo ? "Desactivar cuenta" : "Reactivar cuenta")}</button></form>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-8PZXCBmc.js.map
