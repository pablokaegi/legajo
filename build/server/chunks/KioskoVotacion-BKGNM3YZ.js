import { S as attr, V as escape_html, a8 as attr_style, U as stringify, W as ensure_array_like, T as attr_class, aa as bind_props, K as derived } from './dev-A6DtAQtt.js';
import { p as page } from './state-B1-DNxuA.js';
import './client-MM_a4Frd.js';

//#region src/lib/components/KioskoVotacion.svelte
function KioskoVotacion($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { titulo, cursoNombre, roster, yaVotaron, asignaciones, modo, maxElecciones, permiteBloqueo, tipo, fijo, cerrada, action, form, enEncuesta = false } = $$props;
		let nom = derived(() => modo === "nominacion");
		const bancos = derived(() => tipo === "bancos");
		const legado = derived(() => tipo === "legado");
		const individual = derived(() => fijo !== null);
		let votante = derived(() => fijo);
		let ratings = {};
		let elegidos = [];
		let enviando = false;
		let busqueda = "";
		let busquedaComp = "";
		let verBloqueo = false;
		let votaronSet = derived(() => new Set(yaVotaron));
		let pendientes = derived(() => roster.filter((a) => !votaronSet().has(a.id)));
		let listaFiltrada = derived(() => (roster));
		let nombreVotante = derived(() => roster.find((a) => a.id === votante())?.nombre ?? "");
		let otros = derived(() => roster.filter((a) => a.id !== votante()));
		let otrosFiltrados = derived(() => (otros()));
		let completo = derived(() => elegidos.length >= maxElecciones);
		let companeros = derived(() => votante() != null ? asignaciones[votante()] ?? [] : []);
		let cantCalificadas = derived(() => companeros().filter((c) => ratings[c.id]).length);
		let todosCalificados = derived(() => companeros().length > 0 && cantCalificadas() === companeros().length);
		let todosMinimos = derived(() => legado() && todosCalificados() && companeros().every((c) => ratings[c.id] === 1));
		let payload = derived(() => nom() ? elegidos.map((id) => ({
			id,
			puntaje: 5
		})) : companeros().map((c) => ({
			id: c.id,
			puntaje: ratings[c.id] ?? 0
		})).filter((c) => c.puntaje >= 1));
		let puedeEnviar = derived(() => nom() ? elegidos.length >= 1 : todosCalificados() && !todosMinimos());
		function iniciales(n) {
			return n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
		}
		const ESCALA = [
			{
				p: 1,
				lbl: "Muy poco"
			},
			{
				p: 2,
				lbl: "Poco"
			},
			{
				p: 3,
				lbl: "Me da igual"
			},
			{
				p: 4,
				lbl: "Bastante"
			},
			{
				p: 5,
				lbl: "Mucho"
			}
		];
		$$renderer.push(`<div class="w-full max-w-lg mx-auto space-y-4"><div class="bg-indigo-700 text-white rounded-xl px-5 py-4 flex items-center gap-3"><img${attr("src", page.data.institucion.icono)} alt="" class="h-10 w-10 object-contain bg-white rounded-lg p-1 flex-shrink-0" onerror="this.__e=event"/> <div class="min-w-0"><p class="font-bold text-sm truncate">${escape_html(titulo)}</p> <p class="text-xs text-indigo-200 truncate">🎓 ${escape_html(cursoNombre)}</p></div></div> `);
		if (individual() && fijo !== null && votaronSet().has(fijo)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="rounded-xl border border-teal-200 bg-teal-50 p-5 text-teal-900" role="status"><h1 class="font-bold">Tu voto quedó registrado</h1> <p class="mt-1 text-sm">Gracias por participar. Ya podés cerrar esta página.</p></section>`);
		} else if (cerrada) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-sm text-center">`);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->La votación está cerrada.</div>`);
		} else if (roster.length < 2) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p class="rounded-xl border bg-white px-4 py-5 text-sm text-gray-700">Se necesitan al menos dos estudiantes con matrícula activa para votar.</p>`);
		} else if (votante() == null) {
			$$renderer.push("<!--[3-->");
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="bg-white rounded-xl border border-gray-200 p-4 space-y-3"><div><p class="text-sm font-semibold text-gray-800">Elegí quién va a votar</p> <p class="text-xs text-gray-500">Votaron ${escape_html(yaVotaron.length)} de ${escape_html(roster.length)}.</p></div> <div class="h-2 bg-gray-100 rounded-full overflow-hidden"><div class="h-full bg-indigo-600 transition-all"${attr_style(`width: ${stringify(roster.length ? yaVotaron.length / roster.length * 100 : 0)}%`)}></div></div> <input type="search"${attr("value", busqueda)} aria-label="Buscar estudiante" placeholder="Buscar estudiante…" class="form-input text-sm w-full"/> <div class="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1"><!--[-->`);
			const each_array = ensure_array_like(listaFiltrada());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let alumno = each_array[$$index];
				const voto = votaronSet().has(alumno.id);
				$$renderer.push(`<button${attr("disabled", voto || cerrada, true)}${attr_class(`w-full text-left flex items-center gap-3 p-3 rounded-lg border transition-colors ${stringify(voto ? "bg-green-50 border-green-200 cursor-default" : "bg-white border-gray-200 hover:border-indigo-300 active:bg-indigo-50")}`)}><div${attr_class(`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${stringify(voto ? "bg-green-200 text-green-800" : "bg-indigo-100 text-indigo-700")}`)}>${escape_html(iniciales(alumno.nombre))}</div> <span class="flex-1 text-sm font-medium text-gray-900">${escape_html(alumno.nombre)}</span> `);
				if (voto) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="text-xs text-green-600 font-medium">✓ Votó</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></button>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (pendientes().length === 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="bg-green-50 border border-green-200 rounded-lg p-3 text-center text-sm text-green-700">🎉 ¡Todos los alumnos votaron!</div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="bg-white rounded-xl border border-gray-200 overflow-hidden"><div class="bg-indigo-50 px-4 py-3 flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-9 h-9 rounded-full bg-indigo-200 text-indigo-800 flex items-center justify-center text-xs font-bold">${escape_html(iniciales(nombreVotante()))}</div> <div><p class="text-xs text-indigo-500">Votando</p> <p class="text-sm font-semibold text-indigo-900">${escape_html(nombreVotante())}</p></div></div> `);
			if (!individual()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button${attr("disabled", enviando, true)} class="rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-white">Cancelar</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <fieldset class="min-w-0 p-4 space-y-3"${attr("disabled", enviando, true)}><legend class="sr-only">Encuesta de afinidad</legend> `);
			if (nom()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div><p class="text-sm font-semibold text-gray-800">¿Con quiénes te gustaría trabajar en grupo?</p> <p class="text-xs text-gray-500">Elegí hasta ${escape_html(Math.min(maxElecciones, otros().length))}. Tus compañeros no verán tus respuestas.</p></div> `);
				if (elegidos.length > 0) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="flex flex-wrap gap-1.5"><!--[-->`);
					const each_array_1 = ensure_array_like(elegidos);
					for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
						let id = each_array_1[i];
						$$renderer.push(`<button type="button" class="text-xs px-2.5 py-1.5 rounded-full bg-indigo-600 text-white">${escape_html(i + 1)}. ${escape_html(roster.find((a) => a.id === id)?.nombre)} ✕</button>`);
					}
					$$renderer.push(`<!--]--></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <input type="search"${attr("value", busquedaComp)} aria-label="Buscar compañero" placeholder="Buscar compañero…" class="form-input text-sm w-full"/> <div class="space-y-1 max-h-[45vh] overflow-y-auto pr-1"><!--[-->`);
				const each_array_2 = ensure_array_like(otrosFiltrados());
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let comp = each_array_2[$$index_2];
					const sel = elegidos.includes(comp.id);
					$$renderer.push(`<button type="button"${attr("disabled", !sel && completo(), true)}${attr_class(`w-full text-left flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${stringify(sel ? "bg-indigo-50 border-indigo-400" : completo() ? "bg-gray-50 border-gray-100 opacity-50" : "bg-white border-gray-200 hover:border-indigo-300")}`)}><div${attr_class(`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${stringify(sel ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600")}`)}>${escape_html(sel ? elegidos.indexOf(comp.id) + 1 : iniciales(comp.nombre))}</div> <span class="flex-1 text-sm text-gray-900">${escape_html(comp.nombre)}</span></button>`);
				}
				$$renderer.push(`<!--]--></div> <p class="text-xs text-gray-500 text-right">${escape_html(elegidos.length)} de ${escape_html(maxElecciones)}</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="space-y-2"><h1 class="text-base font-semibold text-gray-900">${escape_html(bancos() ? "¿Cuánto te gustaría compartir el banco con cada compañero?" : "¿Cuánto te gustaría trabajar con cada compañero?")}</h1> <p class="text-sm text-gray-600">Marcá una opción por cada persona sorteada. Tus compañeros no verán tus respuestas.</p> <div class="flex items-center gap-3 text-xs font-semibold text-indigo-800"><progress class="h-2 w-full flex-1 accent-indigo-600" aria-label="Respuestas completas"${attr("max", companeros().length || 1)}${attr("value", cantCalificadas())}></progress> <span aria-live="polite">${escape_html(cantCalificadas())} de ${escape_html(companeros().length)}</span></div></div> <!--[-->`);
				const each_array_3 = ensure_array_like(companeros());
				for (let $$index_4 = 0, $$length = each_array_3.length; $$index_4 < $$length; $$index_4++) {
					let comp = each_array_3[$$index_4];
					$$renderer.push(`<fieldset${attr_class(`min-w-0 rounded-xl border px-3 pb-3 pt-2 ${stringify(ratings[comp.id] ? "border-indigo-300 bg-indigo-50/50" : "border-gray-200")}`)}><legend class="max-w-full break-words px-1 text-sm font-semibold text-gray-900">${escape_html(comp.nombre)}</legend> <div class="grid grid-cols-5 gap-1.5"><!--[-->`);
					const each_array_4 = ensure_array_like(ESCALA);
					for (let $$index_3 = 0, $$length = each_array_4.length; $$index_3 < $$length; $$index_3++) {
						let e = each_array_4[$$index_3];
						$$renderer.push(`<button type="button"${attr("aria-pressed", ratings[comp.id] === e.p)}${attr("aria-label", `${stringify(e.p)} · ${stringify(e.lbl)}`)}${attr_class(`min-h-11 rounded-lg border text-sm font-bold transition-colors ${stringify(ratings[comp.id] === e.p ? "border-indigo-700 bg-indigo-700 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-indigo-500")}`)}>${escape_html(e.p)}</button>`);
					}
					$$renderer.push(`<!--]--></div> <div class="mt-1 flex justify-between text-xs text-gray-600"><span>Muy poco</span> <span class="font-semibold text-indigo-800">${escape_html(ESCALA.find((e) => e.p === ratings[comp.id])?.lbl ?? "")}</span> <span>Mucho</span></div></fieldset>`);
				}
				$$renderer.push(`<!--]--> `);
				if (todosMinimos()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-xs text-red-600">En esta votación anterior no se admite asignar 1 a todos.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--> `);
			if (permiteBloqueo) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="space-y-2 rounded-lg bg-gray-50 px-3 py-2"><button type="button" class="min-h-11 w-full text-left text-sm font-medium text-indigo-800"${attr("aria-expanded", verBloqueo)}>${escape_html("Pedir no quedar con alguien (opcional)")}</button> `);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (form?.error) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p role="alert" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">${escape_html(form.error)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <form method="POST"${attr("action", action)}><input type="hidden" name="votanteMoodleId"${attr("value", votante())}/> <input type="hidden" name="calificaciones"${attr("value", JSON.stringify(payload()))}/> <input type="hidden" name="bloqueadoMoodleId"${attr("value", "")}/> <button type="submit"${attr("disabled", !puedeEnviar(), true)}${attr_class(`btn-primary w-full ${stringify(!puedeEnviar() ? "opacity-50" : "")}`)}>`);
			if (nom()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`${escape_html(elegidos.length > 0 ? "✓ Enviar mi votación" : "Elegí al menos un compañero")}`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`${escape_html(todosCalificados() ? "✓ Enviar mi votación" : `Falta calificar (${cantCalificadas()}/${companeros().length})`)}`);
			}
			$$renderer.push(`<!--]--></button></form></fieldset></div>`);
		}
		$$renderer.push(`<!--]--></div>`);
		bind_props($$props, { enEncuesta });
	});
}

export { KioskoVotacion as K };
//# sourceMappingURL=KioskoVotacion-BKGNM3YZ.js.map
