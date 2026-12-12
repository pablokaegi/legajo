import { R as head, S as attr, U as stringify, T as attr_class, V as escape_html, W as ensure_array_like, K as derived } from './dev-CzbBizsw.js';
import { f as fechaFamilia, m as mensajeAcompanamiento } from './familia-CShVUKsA.js';
import { C as CATEGORIA_POR_ID } from './categorias-pYssDZGU.js';
import { E as EncabezadoInforme } from './EncabezadoInforme-DWXd50e6.js';
import { C as CompartirFamilia } from './CompartirFamilia-y8bIBElK.js';
import './state-hwPg4BJv.js';
import './client-CjotbwSA.js';
import './internal-CcZadT9T.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/gabinete/casos/[id]/informe/InformeFamiliar.svelte
function InformeFamiliar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { alumno, curso, registros } = $$props;
		let seleccion = [];
		let mensaje = "";
		const elegidos = derived(() => registros.filter((_, i) => seleccion.includes(i)));
		const texto = derived(() => mensajeAcompanamiento(alumno, elegidos(), mensaje));
		$$renderer.push(`<article class="card space-y-4 print:shadow-none print:border-0">`);
		EncabezadoInforme($$renderer, { titulo: "Informe de acompañamiento" });
		$$renderer.push(`<!----> <p><strong>${escape_html(alumno)}</strong>${escape_html(curso ? " · " + curso : "")}</p> <section class="space-y-3 print:hidden"><h2 class="text-base font-semibold">Preparar la versión para la familia</h2> <p class="text-sm text-gray-600">Elegí qué registros incluir o redactá un mensaje propio. El informe impreso y el mensaje compartirán la misma selección. Evitá datos de salud, notas internas y nombres de terceros.</p> `);
		if (registros.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<fieldset class="space-y-2"><legend class="text-sm font-medium">Registros marcados para la familia</legend> <!--[-->`);
			const each_array = ensure_array_like(registros);
			for (let indice = 0, $$length = each_array.length; indice < $$length; indice++) {
				let r = each_array[indice];
				$$renderer.push(`<label class="flex items-start gap-3 border rounded-xl p-3 cursor-pointer text-sm"><input type="checkbox" class="mt-1"${attr("value", indice)}${attr("checked", seleccion.includes(indice), true)}/> <span class="space-y-1 min-w-0 break-words"><strong class="block">${escape_html(fechaFamilia(r.fecha))}</strong> <span class="block whitespace-pre-line">${escape_html(r.descripcion)}</span> `);
				if (r.acuerdos) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="block whitespace-pre-line">Acuerdos · ${escape_html(r.acuerdos)}</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></span></label>`);
			}
			$$renderer.push(`<!--]--></fieldset>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="text-sm rounded-lg bg-amber-50 p-3 text-amber-950">Todavía no se marcó ninguna intervención para incluir en el informe familiar. Podés redactar una síntesis acá o marcar una intervención al registrarla en la ficha.</p>`);
		}
		$$renderer.push(`<!--]--> <label class="block space-y-1"><span class="text-sm font-medium">Mensaje del gabinete</span> <textarea class="form-input text-sm" rows="4" maxlength="1500" placeholder="Qué avances observamos, cómo acompañar desde casa y cuándo volveremos a conversar.">`);
		const $$body = escape_html(mensaje);
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</textarea></label> <p class="text-xs text-gray-600">El texto se usa solo en esta vista y se pierde al salir. Confirmá con dirección que el contacto es adecuado.</p> `);
		if (texto()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="space-y-3">`);
			CompartirFamilia($$renderer, {
				titulo: "Informe de acompañamiento",
				texto: texto(),
				destino: alumno
			});
			$$renderer.push(`<!----> <button type="button" class="btn-secondary text-sm">Imprimir selección / Guardar PDF</button></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section> `);
		if (texto()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="hidden print:block space-y-4"><!--[-->`);
			const each_array_1 = ensure_array_like(elegidos());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let r = each_array_1[$$index_1];
				$$renderer.push(`<div class="space-y-1"><h3 class="font-semibold">${escape_html(fechaFamilia(r.fecha))}</h3> <p class="whitespace-pre-line">${escape_html(r.descripcion)}</p> `);
				if (r.acuerdos) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="whitespace-pre-line">Acuerdos · ${escape_html(r.acuerdos)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--> `);
			if (mensaje.trim());
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="grid grid-cols-2 gap-10 pt-12 text-center text-xs text-gray-600 break-inside-avoid"><div class="border-t border-gray-400 pt-1">Equipo de orientación</div> <div class="border-t border-gray-400 pt-1">Familia (firma y aclaración)</div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></article>`);
	});
}
//#endregion
//#region src/routes/gabinete/casos/[id]/informe/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const familia = derived(() => data.para === "familia");
		const fmt = (f) => {
			if (!f) return "—";
			return (typeof f === "string" && /^\d{4}-\d{2}-\d{2}$/.test(f) ? /* @__PURE__ */ new Date(f + "T12:00:00") : new Date(f)).toLocaleDateString("es-AR");
		};
		const NIVEL = {
			alerta: "Alerta",
			atencion: "Atención",
			ok: "Sin señales",
			sin_datos: "Sin datos"
		};
		head("aez53f", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Informe de acompañamiento · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex flex-wrap items-center gap-3 print:hidden"><a${attr("href", `/gabinete/casos/${stringify(data.caso.id)}`)} class="text-indigo-600 text-sm hover:underline">← Caso</a> <div class="flex gap-1"><a href="?para=direccion"${attr_class(`text-xs px-3 py-1.5 rounded-full ${stringify(familia() ? "bg-gray-100 text-gray-700" : "bg-indigo-600 text-white")}`)}>Para dirección</a> <a href="?para=familia"${attr_class(`text-xs px-3 py-1.5 rounded-full ${stringify(familia() ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-700")}`)}>Para la familia</a></div> `);
		if (!familia()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button class="btn-primary text-sm ml-auto">Imprimir / Guardar PDF</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (data.para === "familia") {
			$$renderer.push("<!--[0-->");
			if (data.proteccion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="card space-y-2 text-sm print:hidden"><h2 class="text-base font-bold text-amber-900">Comunicación por el circuito institucional</h2> <p>Antes de contactar a la familia, revisá con dirección las medidas de cuidado, quién puede recibir información y por qué canal. Si corresponde activar un protocolo, hacelo de inmediato.</p> <p>Para resguardar al estudiante, esta vista no ofrece impresión ni envío por WhatsApp. Revisá la ficha y sus categorías con el equipo.</p> <a href="/gabinete/guia" class="inline-block underline">Ver la guía de actuación del gabinete</a></section>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!---->`);
				InformeFamiliar($$renderer, {
					alumno: data.caso.alumnoNombre,
					curso: data.caso.cursoNombre,
					registros: data.intervenciones
				});
				$$renderer.push(`<!---->`);
			}
			$$renderer.push(`<!--]-->`);
		} else {
			$$renderer.push("<!--[-1-->");
			const c = data.caso;
			const tipoNombre = new Map(data.tipos.map((t) => [t.id, t.nombre]));
			const estadoNombre = new Map(data.estados.map((e) => [e.id, e.nombre]));
			$$renderer.push(`<article class="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 space-y-5 print:border-0 print:p-0">`);
			EncabezadoInforme($$renderer, {
				titulo: "Informe de seguimiento — Gabinete psicopedagógico",
				subtitulo: "Documento reservado"
			});
			$$renderer.push(`<!----> <table class="w-full text-sm"><tbody><tr><td class="py-0.5 text-gray-500 w-40">Alumno/a</td><td class="font-medium">${escape_html(c.alumnoNombre)}</td></tr><tr><td class="py-0.5 text-gray-500">Curso</td><td>${escape_html(c.cursoNombre ?? "—")}</td></tr><tr><td class="py-0.5 text-gray-500">Acompaña</td><td>Gabinete psicopedagógico${escape_html(data.responsable ? ` — ${data.responsable}` : "")}</td></tr><tr><td class="py-0.5 text-gray-500">Seguimiento desde</td><td>${escape_html(fmt(c.createdAt))}</td></tr><tr><td class="py-0.5 text-gray-500">Estado / nivel</td><td>${escape_html(estadoNombre.get(c.estado))} · nivel ${escape_html(c.nivel)} de apoyo</td></tr><tr><td class="py-0.5 text-gray-500">Derivado por</td><td>${escape_html(c.derivadoPor)}</td></tr>`);
			if (c.estado !== "cerrado") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<tr><td class="py-0.5 text-gray-500">Próximo encuentro / revisión</td><td>${escape_html(fmt(c.proximaRevision))}</td></tr>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></tbody></table> <section class="space-y-1"><h2 class="text-sm font-bold text-gray-900">Motivo de intervención</h2> `);
			if (data.categorias.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<ul class="text-sm text-gray-800 list-disc pl-5"><!--[-->`);
				const each_array = ensure_array_like(data.categorias);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let id = each_array[$$index];
					$$renderer.push(`<li>${escape_html(CATEGORIA_POR_ID.get(id)?.nombre)}</li>`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (c.motivo) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm text-gray-800 whitespace-pre-line">${escape_html(c.motivo)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section> `);
			if (c.fortalezas) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="space-y-1"><h2 class="text-sm font-bold text-gray-900">Fortalezas</h2> <p class="text-sm text-gray-800 whitespace-pre-line">${escape_html(c.fortalezas)}</p></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.indicadores) {
				$$renderer.push("<!--[0-->");
				const ind = data.indicadores;
				$$renderer.push(`<section class="space-y-1 break-inside-avoid"><h2 class="text-sm font-bold text-gray-900">Indicadores actuales (alerta temprana)</h2> <table class="w-full text-sm"><tbody><!--[-->`);
				const each_array_1 = ensure_array_like([
					["Asistencia", ind.asistencia],
					["Conducta", ind.conducta],
					["Rendimiento", ind.rendimiento],
					["Vínculos", ind.vinculos]
				]);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let [area, i] = each_array_1[$$index_1];
					const x = i;
					$$renderer.push(`<tr class="border-b border-gray-100 align-top"><td class="py-1 text-gray-700 w-28">${escape_html(area)}</td><td class="py-1 w-24 font-medium">${escape_html(NIVEL[x.nivel])}</td><td class="py-1 text-gray-700">${escape_html(x.detalle)}</td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.vinculos.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="space-y-1 break-inside-avoid"><h2 class="text-sm font-bold text-gray-900">Trabajo en grupo y vínculos</h2> <!--[-->`);
				const each_array_2 = ensure_array_like(data.vinculos);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let v = each_array_2[$$index_2];
					$$renderer.push(`<p class="text-sm text-gray-800">${escape_html(fmt(v.fecha))} · ${escape_html(v.nombreAgrupacion)}${escape_html(v.rol ? ` · rol: ${v.rol}` : "")} `);
					if (v.notaPedagogica.tipo === "acompanar") {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`— ${escape_html(v.notaPedagogica.observaciones.join(" "))}`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></p>`);
				}
				$$renderer.push(`<!--]--></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <section class="space-y-2"><h2 class="text-sm font-bold text-gray-900">Intervenciones</h2> `);
			const each_array_3 = ensure_array_like(data.intervenciones);
			if (each_array_3.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let i = each_array_3[$$index_3];
					$$renderer.push(`<div class="border-l-2 border-gray-300 pl-3 break-inside-avoid"><p class="text-xs text-gray-500">${escape_html(fmt(i.fecha))} · ${escape_html(tipoNombre.get(i.tipo) ?? i.tipo)} · ${escape_html(i.autor)}</p> <p class="text-sm text-gray-800 whitespace-pre-line">${escape_html(i.descripcion)}</p> `);
					if (i.acuerdos) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="text-sm text-gray-800 whitespace-pre-line"><strong>Acuerdos:</strong> ${escape_html(i.acuerdos)}</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p class="text-sm text-gray-500">Sin intervenciones registradas.</p>`);
			}
			$$renderer.push(`<!--]--></section> <div class="grid grid-cols-2 gap-10 pt-12 text-center text-xs text-gray-600"><div class="border-t border-gray-400 pt-1">Gabinete psicopedagógico<br/>${escape_html(data.emisor)}</div> <div class="border-t border-gray-400 pt-1">Dirección</div></div> <p class="text-xs text-gray-600">Este documento reservado contiene información sensible del estudiante. Uso institucional exclusivo.</p></article>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Ci44bGu7.js.map
