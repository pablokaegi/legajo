import { R as head, V as escape_html, S as attr, U as stringify, W as ensure_array_like, T as attr_class, K as derived } from './dev-A6DtAQtt.js';
import './client-MM_a4Frd.js';
import { P as PestanasGrupos } from './PestanasGrupos-DRV-W28h.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/agrupamientos/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const s = derived(() => data.sesion);
		const bancos = derived(() => s().tipo === "bancos");
		const anterior = derived(() => s().tipo === "legado");
		const terminado = derived(() => s().finalizado || !!(s().hasta && s().hasta < data.hoy));
		const activa = derived(() => !!s().grupoId && !terminado() && s().fecha <= data.hoy);
		const faltan = derived(() => data.total - data.emitidos);
		const url = derived(() => "/agrupamientos/" + s().id);
		const fecha = (d) => d.split("-").reverse().join("/");
		const metodo = {
			afinidad: "Por votación",
			azar: "Al azar",
			desempeno: "Por desempeño"
		};
		head("mym124", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(s().titulo)} · Agrupamientos</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><a href="/agrupamientos" class="text-sm font-semibold text-indigo-700 print:hidden">← Agrupamientos</a> <header class="space-y-1"><p class="text-xs font-bold uppercase tracking-wide text-indigo-700">${escape_html(bancos() ? "Bancos del curso" : anterior() ? "Votación anterior" : "Trabajo en grupo")} · ${escape_html(s().cursoNombre)}</p> <h1 class="text-2xl font-bold text-gray-900">${escape_html(s().titulo)}</h1> <p class="text-sm text-gray-600">${escape_html(fecha(s().fecha))}${escape_html(s().hasta ? " al " + fecha(s().hasta) : "")} `);
		if (!anterior()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`· ${escape_html(metodo[s().criterio])} · ${escape_html(bancos() ? "En parejas" : "Hasta " + s().tamano + " integrantes")}`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></p></header> `);
		if (s().tipo === "trabajo" && s().grupoId && data.gestion) {
			$$renderer.push("<!--[0-->");
			PestanasGrupos($$renderer, {
				scrum: false,
				id: s().id
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (form?.error) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert" class="rounded-lg bg-rose-50 p-3 text-rose-800">${escape_html(form.error)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="text-emerald-800">${escape_html(form.ok)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.altas > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="card text-sm">Hay ${escape_html(data.altas)} incorporaciones posteriores al inicio. Para incluirlas, armá una nueva distribución. Los lugares de quienes ya no cursan quedan libres.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (s().grupoId) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950 print:hidden" role="status"><div><strong>${escape_html(terminado() ? "Período finalizado" : activa() ? "Distribución vigente" : "Distribución programada")}</strong> <p>${escape_html(s().criterio === "afinidad" ? "Votación cerrada. " : "")}${escape_html(bancos() ? "El plano quedó guardado." : "Los equipos quedaron guardados.")}</p></div> <div class="flex flex-wrap gap-2">`);
			if (activa()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a${attr("href", `/pizarra/${stringify(s().cursoId)}?tab=${stringify(bancos() ? "plano" : "grupos&equipo=" + s().grupoId)}`)} class="btn-primary">Abrir pizarra</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <button class="btn-secondary">Imprimir</button></div></div>`);
		} else if (s().finalizado) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="card">Votación cancelada. Los votos recibidos se conservan para gabinete.</p>`);
		} else if (s().criterio === "afinidad") {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<section class="card space-y-3 print:hidden"><div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-bold text-gray-900">${escape_html(data.habilitada ? "Votación abierta" : terminado() ? "Plazo vencido" : "Votación cerrada")}</h2> <strong aria-live="polite" class="text-indigo-800">${escape_html(data.emitidos)} de ${escape_html(data.total)} votos</strong></div> <progress class="h-2 w-full svelte-mym124"${attr("value", data.emitidos)}${attr("max", data.total || 1)}></progress> `);
			if (data.habilitada && !anterior()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm text-gray-600">Con el último voto aparecerán acá ${escape_html(bancos() ? "los bancos asignados" : "los equipos")}. Esta pantalla se actualiza sola.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.gestion && data.habilitada) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex flex-wrap gap-2"><a class="btn-primary"${attr("href", `${stringify(url())}/votar`)}>Votar en esta tablet</a> `);
				if (data.conEnlaces) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a class="btn-secondary"${attr("href", `${stringify(url())}/votar?enlaces=1#enlaces`)}>Repartir enlaces individuales</a>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<form method="POST" action="?/pases"><button class="btn-secondary" name="habilitar" value="si">Habilitar enlaces individuales</button></form>`);
				}
				$$renderer.push(`<!--]--></div> <p class="text-xs text-gray-600">Supervisá la tablet docente. Si usan su celular, entregá a cada estudiante solo su enlace.</p> `);
				if (data.conEnlaces) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<form method="POST" action="?/pases"><button class="text-xs text-indigo-700 underline" name="habilitar" value="no">Desactivar los enlaces de esta votación</button></form>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.gestion && data.emitidos > 0) {
				$$renderer.push("<!--[0-->");
				if (anterior() && !data.division) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm">Para activar el plano, administración debe vincular esta materia a su curso.</p> `);
					if (data.admin) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<a class="btn-secondary" href="/agrupamientos/nueva?tipo=bancos">Vincular curso</a>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<form method="POST" action="?/cerrar" class="space-y-3">`);
					if (anterior()) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<label class="block text-sm">Activar en ${escape_html(data.division)} desde hoy hasta <input class="form-input" type="date"${attr("min", data.hoy)} name="hasta" required=""/></label>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (faltan() > 0) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<label class="block text-sm"><input type="checkbox" name="parcial" value="si" required=""/> Cerrar sin esperar ${escape_html(faltan())} voto(s). Se incluirá a quienes faltan sin inventar puntajes.</label>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <button class="btn-primary">${escape_html(anterior() ? "Recuperar votos y guardar plano" : bancos() ? "Cerrar y mostrar bancos" : "Cerrar y mostrar equipos")}</button></form>`);
				}
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.simular && data.habilitada && faltan() > 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<details class="text-sm text-gray-600"><summary class="cursor-pointer">Prueba con alumnos de la demo</summary> <form class="mt-2" method="POST" action="?/cerrar"><p class="mb-2">Se completarán los ${escape_html(faltan())} votos pendientes con puntajes simulados y un pedido de separación. Se conservarán los votos existentes.</p> <button name="simular" value="si" class="btn-secondary">Simular votos pendientes y cerrar</button></form></details>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <!--[-->`);
		const each_array = ensure_array_like(data.resultado);
		for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
			let res = each_array[$$index_2];
			const plano = bancos() || res.id === 0;
			$$renderer.push(`<section class="card space-y-4"><h2 class="text-lg font-bold text-gray-900">${escape_html(anterior() ? res.nombre : bancos() ? "Plano del aula" : "Equipos de trabajo")}</h2> `);
			if (res.id === 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm text-gray-600">Vista previa calculada con los votos anteriores. El plano se confirma al elegir un plazo.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (plano) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="mx-auto w-3/4 rounded-lg bg-slate-800 py-2 text-center text-xs font-bold uppercase tracking-widest text-white">Frente del aula</div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div${attr_class(`grid gap-3 ${stringify(plano ? "plano" : "sm:grid-cols-2")}`, "svelte-mym124")}><!--[-->`);
			const each_array_1 = ensure_array_like(res.grupos);
			for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
				let grupo = each_array_1[i];
				$$renderer.push(`<article class="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 svelte-mym124"><h3 class="mb-2 text-xs font-bold uppercase tracking-wide text-indigo-700">${escape_html(plano ? "Banco" : "Equipo")} ${escape_html(i + 1)}</h3> <ul class="space-y-1"><!--[-->`);
				const each_array_2 = ensure_array_like(grupo);
				for (let $$index = 0, $$length = each_array_2.length; $$index < $$length; $$index++) {
					let a = each_array_2[$$index];
					$$renderer.push(`<li class="rounded-md bg-white p-2 text-sm font-semibold text-gray-900 svelte-mym124">${escape_html(a.nombre)}</li>`);
				}
				$$renderer.push(`<!--]--> `);
				if (!grupo.length || plano && grupo.length === 1) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<li class="rounded-md border border-dashed p-2 text-xs text-gray-600 svelte-mym124">Lugar libre</li>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></ul></article>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (!res.grupos.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p>El resultado no está disponible. Revisá el padrón.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section>`);
		}
		$$renderer.push(`<!--]--> `);
		if (data.reservado || data.gestion && s().grupoId) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="card space-y-2 print:hidden"><h2 class="font-bold text-gray-900">${escape_html(data.reservado ? "Seguimiento de gabinete" : "Evaluación del período")}</h2> <p class="text-sm text-gray-600">${escape_html(data.reservado ? "Consultá los antecedentes y las respuestas individuales en la vista reservada. " : "")}${escape_html(terminado() ? "Podés registrar cómo funcionó y compartir una encuesta individual." : "Cuando termine el período podrás evaluar la experiencia y compartir las encuestas por WhatsApp.")}</p> <a class="btn-primary"${attr("href", `${stringify(url())}/seguimiento`)}>${escape_html(data.reservado ? "Abrir seguimiento" : terminado() ? "Evaluar y compartir encuestas" : "Ver seguimiento")}</a> `);
			if (data.reservado && s().criterio === "afinidad" && data.emitidos) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a class="btn-secondary"${attr("href", `${stringify(url())}/estadisticas`)}>Análisis de la votación</a> `);
				if (anterior()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a class="btn-secondary"${attr("href", `${stringify(url())}/resultados`)}>Resultados anteriores</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.gestion && !anterior() && !s().finalizado && (!terminado() || !s().grupoId)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<details class="card text-sm print:hidden"><summary class="cursor-pointer font-medium text-gray-700">${escape_html(s().grupoId ? "Finalizar período antes de la fecha" : "Cancelar votación")}</summary> <form class="mt-3 space-y-3" method="POST" action="?/finalizar"><input type="hidden" name="conResultado"${attr("value", s().grupoId ? "si" : "no")}/> <label class="block"><input type="checkbox" name="confirmar" value="si" required=""/> ${escape_html(s().grupoId ? "Dejar de mostrar esta distribución en la pizarra y habilitar la evaluación final." : "Cerrar sin generar una distribución. Los votos ya registrados se conservarán.")}</label> <button class="btn-secondary">${escape_html(s().grupoId ? "Finalizar período" : "Confirmar cancelación")}</button></form></details>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-rPW2cyyj.js.map
