import { R as head, S as attr, U as stringify, V as escape_html, W as ensure_array_like, T as attr_class } from './dev-A6DtAQtt.js';

//#region src/routes/institucional/salidas/[id]/archivo/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		head("1nej71k", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Archivo de autorizaciones — ${escape_html(data.salida.titulo)}</title>`);
			});
			$$renderer.push(`<style>
    @media print {
      .no-print { display: none !important; }
      .pagina-rotura { page-break-after: always; }
      body { background: white !important; }
    }
  </style>`);
		});
		$$renderer.push(`<div class="space-y-4"><div class="flex items-center justify-between gap-2 no-print"><a${attr("href", `/institucional/salidas/${stringify(data.salida.id)}`)} class="text-indigo-600 text-sm hover:underline">← Volver a la salida</a> <button class="btn-primary text-sm">🖨 Imprimir / Guardar PDF</button></div> <div class="card bg-indigo-50 border-indigo-200 space-y-1"><div class="flex items-center gap-3"><img${attr("src", data.institucion.icono)} alt="" class="h-12 w-12 object-contain bg-white rounded-lg p-1 flex-shrink-0" onerror="this.__e=event"/> <div><p class="text-sm font-bold text-indigo-800">${escape_html(data.institucion.nombre)}</p> <p class="text-xs text-indigo-600">${escape_html(data.institucion.nivel)}</p></div></div> <h1 class="text-xl font-bold text-gray-900 pt-2">${escape_html(data.salida.titulo)}</h1> <div class="text-sm text-gray-700 grid sm:grid-cols-2 gap-x-4 gap-y-0.5 pt-1"><p>📅 <strong>Fecha:</strong> ${escape_html(data.salida.fecha)}</p> <p>🎓 <strong>Curso:</strong> ${escape_html(data.salida.cursoNombre)}</p> <p>📍 <strong>Destino:</strong> ${escape_html(data.salida.destino)}</p> <p>👤 <strong>Responsable:</strong> ${escape_html(data.salida.responsableNombre)}</p></div> <p class="text-xs text-gray-500 pt-2">Documentos recibidos para revisar: <strong class="text-green-700">${escape_html(data.recibidas.length)}</strong> `);
		if (data.pendientes.length > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`· Pendientes: <strong class="text-amber-700">${escape_html(data.pendientes.length)}</strong>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></p></div> `);
		if (data.pendientes.length > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="card bg-amber-50 border-amber-200 no-print"><p class="text-sm font-semibold text-amber-800 mb-1">⏳ Pendientes (${escape_html(data.pendientes.length)})</p> <p class="text-xs text-amber-700">${escape_html(data.pendientes.map((a) => a.alumnoNombre).join(" · "))}</p></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.recibidas.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="card text-center py-10"><p class="text-3xl mb-2">📭</p> <p class="text-gray-500 text-sm">Todavía no se recibieron autorizaciones para esta salida.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="space-y-3"><!--[-->`);
			const each_array = ensure_array_like(data.recibidas);
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let aut = each_array[i];
				const ruta = "/institucional/salidas/" + data.salida.id + "/archivo/" + aut.id;
				$$renderer.push(`<div${attr_class(`card space-y-2 ${stringify(i < data.recibidas.length - 1 ? "pagina-rotura" : "")}`)}><div class="flex items-start justify-between gap-2"><div><p class="font-semibold text-gray-900">${escape_html(aut.alumnoNombre)}</p> <p class="text-xs text-gray-500">Autorización para "${escape_html(data.salida.titulo)}" — ${escape_html(data.salida.cursoNombre)}</p></div> <p class="text-xs text-gray-400 flex-shrink-0">${escape_html(aut.documentoSubidoAt ? new Date(aut.documentoSubidoAt).toLocaleDateString("es-AR") : "")}</p></div> `);
				if (aut.imagen) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<img${attr("src", ruta)}${attr("alt", `Autorización de ${stringify(aut.alumnoNombre)}`)} class="w-full max-h-[800px] object-contain border border-gray-200 rounded-lg bg-gray-50"/>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<p class="text-xs text-gray-600">Documento PDF anexo. Imprimilo por separado.</p>`);
				}
				$$renderer.push(`<!--]--> <a${attr("href", ruta + "?descargar")} target="_blank" rel="noreferrer" class="text-indigo-700 text-sm no-print">Descargar documento individual</a></div>`);
			}
			$$renderer.push(`<!--]--></div> <p class="text-sm text-gray-500 no-print">Archivo reservado para uso institucional. Las fotografías se imprimen con el listado. Descargá e imprimí los PDF individuales por separado.</p>`);
		}
		$$renderer.push(`<!--]--> `);
		if (data.fueraDePadron) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm text-amber-800 no-print">Hay registros fuera de la matrícula actual. No se incluyen en el listado.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-BDV_gnY9.js.map
