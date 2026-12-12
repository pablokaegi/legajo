import { R as head, S as attr, V as escape_html, U as stringify, W as ensure_array_like, T as attr_class, K as derived } from './dev-A6DtAQtt.js';
import { j as avisoSalida } from './salidas2-Bg0pDnNB.js';
import { p as page } from './state-B1-DNxuA.js';
import './client-MM_a4Frd.js';
import { C as CompartirFamilia } from './CompartirFamilia-77Gnlth3.js';
import { F as FichaSalida } from './FichaSalida-BK8Vd8Ss.js';
import './db-EpmJEgiT.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-DlvN1z8g.js';
import 'drizzle-orm';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';
import './gestionEscolar-Bjj8_igU.js';
import '@sveltejs/kit';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import '@sveltejs/kit/internal/server';

//#region src/routes/institucional/salidas/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const institucion = derived(() => data.institucion);
		const salida = derived(() => data.salida);
		const recibidas = derived(() => data.autorizaciones.filter((a) => a.recibido).length);
		const estados = {
			borrador: "Borrador",
			aprobado: "Aprobada",
			realizado: "Realizada",
			cancelado: "Cancelada"
		};
		let busqueda = "";
		let seleccion = [];
		const alumnos = derived(() => data.disponibles.filter((a) => a.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())));
		head("19nw819", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(salida().titulo)} — Legajo</title>`);
			});
		});
		if (data.imprimir) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="max-w-2xl mx-auto p-6 text-sm text-gray-900"><div class="flex items-center gap-4 border-b-2 border-gray-800 pb-4 mb-6"><img${attr("src", institucion().icono)} alt="" class="h-16 w-16 object-contain" onerror="this.__e=event"/> <div class="flex-1"><p class="font-bold text-base">${escape_html(institucion().nombre)}</p> <p class="text-xs">${escape_html(institucion().nivel)}</p> `);
			if (institucion().direccion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-xs">${escape_html(institucion().direccion)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (institucion().telefono) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-xs">Tel.: ${escape_html(institucion().telefono)} | ${escape_html(institucion().email)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div> <h1 class="text-center text-base font-bold uppercase mb-1">AUTORIZACIÓN DE SALIDA DIDÁCTICA</h1> <p class="text-center text-xs text-gray-500 mb-6">Formulario de autorización – Complete y devuelva firmado</p> <div class="border border-gray-300 rounded p-4 mb-5 space-y-2"><p><strong>Actividad:</strong> ${escape_html(salida().titulo)}</p> <p><strong>Destino:</strong> ${escape_html(salida().destino)}</p> <p><strong>Fecha:</strong> ${escape_html(salida().fecha.split("-").reverse().join("/"))}</p> <p><strong>Curso / Grupo:</strong> ${escape_html(salida().cursoNombre)}</p> <p><strong>Docente responsable:</strong> ${escape_html(salida().responsableNombre)}</p> `);
			if (salida().cantidadAlumnos) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p><strong>Cantidad de alumnos:</strong> ${escape_html(salida().cantidadAlumnos)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (salida().costoEstimado) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p><strong>Costo estimado por alumno:</strong> ${escape_html(salida().costoEstimado)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (salida().descripcion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="mt-2 text-xs text-gray-700 whitespace-pre-wrap">${escape_html(salida().descripcion)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="border border-gray-300 rounded p-4 mb-5"><p class="font-semibold mb-4">Autorización del padre / madre / tutor</p> <p class="mb-6 text-xs">Yo, _________________________________ (nombre y apellido), DNI ___________________,
      en carácter de padre / madre / tutor del/la alumno/a
      _________________________________, autorizo su participación en la salida didáctica descripta arriba.</p> <div class="flex gap-8 mt-6"><div class="flex-1"><div class="border-b border-gray-400 mb-1 h-8"></div> <p class="text-xs text-center">Firma y aclaración</p></div> <div class="w-36"><div class="border-b border-gray-400 mb-1 h-8"></div> <p class="text-xs text-center">Fecha</p></div></div></div> <p class="text-xs text-gray-400 text-center">${escape_html(institucion().nombre)}`);
			if (institucion().direccion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`· ${escape_html(institucion().direccion)}`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p> <div class="no-print mt-6 text-center svelte-19nw819"><button class="btn-primary text-sm">🖨 Imprimir</button> <a${attr("href", `/institucional/salidas/${stringify(salida().id)}`)} class="ml-3 text-sm text-indigo-600 hover:underline">← Volver</a></div></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="space-y-4"><a href="/institucional/salidas" class="text-sm text-indigo-700">← Salidas y viajes</a> <div class="card space-y-3"><div class="flex items-center justify-between gap-2"><h2 class="text-xl font-bold">${escape_html(salida().titulo)}</h2> <span class="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-800">${escape_html(estados[salida().estado])}</span></div> <p>${escape_html(salida().cursoNombre)} · ${escape_html(salida().destino)} · ${escape_html(salida().fecha.split("-").reverse().join("/"))}</p> <p class="text-sm">A cargo de ${escape_html(salida().responsableNombre)}`);
			if (salida().cantidadAlumnos) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`· ${escape_html(salida().cantidadAlumnos)} estudiantes previstos`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p> `);
			if (salida().costoEstimado) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm">Costo estimado por estudiante · ${escape_html(salida().costoEstimado)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (salida().descripcion) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm whitespace-pre-line">${escape_html(salida().descripcion)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (salida().notas) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-sm bg-amber-50 rounded-lg p-3 whitespace-pre-line print:hidden"><strong>Notas internas</strong><br/>${escape_html(salida().notas)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <a href="?imprimir" class="btn-secondary inline-block text-sm print:hidden">Imprimir formulario para firmar</a></div> `);
			if (form?.error) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="text-red-700" role="alert">${escape_html(form.error)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (!salida().cursoMoodleId) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="card text-sm">Archivo institucional anterior a la vinculación con Moodle. Para solicitar autorizaciones nuevas, creá otra salida seleccionando el curso.</p>`);
			} else if (salida().estado === "borrador") {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<details class="card"><summary class="cursor-pointer font-semibold">Editar borrador</summary> `);
				FichaSalida($$renderer, {
					hoy: data.hoy,
					salida: salida()
				});
				$$renderer.push(`<!----></details> <form action="?/estado" method="POST" class="card space-y-3"><h3 class="font-semibold">Habilitar solicitudes a las familias</h3> <p class="text-sm">Revisá los datos antes de continuar. Una vez aprobada, la información del viaje queda fijada.</p> <label class="flex gap-2 items-start text-sm"><input type="checkbox" required="" name="confirmar" value="1"/>Verifiqué la aprobación institucional de esta salida.</label> <button type="submit" name="estado" value="aprobado" class="btn-primary">Registrar aprobación</button></form>`);
			} else if (salida().estado === "aprobado" && !data.vigente) {
				$$renderer.push("<!--[2-->");
				$$renderer.push(`<p class="card text-sm">Ya pasó la fecha de la salida. Los enlaces de entrega vencieron.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.vigente && data.disponibles.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<details class="card print:hidden"${attr("open", !data.autorizaciones.length, true)}><summary class="cursor-pointer font-semibold">Seleccionar estudiantes de ${escape_html(salida().cursoNombre)}</summary> <form method="POST" action="?/agregarAlumnos" class="mt-3 space-y-3"><input type="search" aria-label="Buscar estudiante"${attr("value", busqueda)} placeholder="Buscar estudiante" class="form-input"/> <div class="flex gap-4 flex-wrap text-sm text-indigo-700"><button type="button">Seleccionar visibles</button> <button type="button">Limpiar selección</button></div> <div class="max-h-64 overflow-y-auto divide-y divide-gray-100">`);
				const each_array = ensure_array_like(alumnos());
				if (each_array.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let a = each_array[$$index];
						$$renderer.push(`<label class="flex gap-3 items-center py-3 text-sm"><input type="checkbox"${attr("value", a.id)}${attr("checked", seleccion.includes(a.id), true)}/> ${escape_html(a.nombre)}</label>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<p class="text-sm text-gray-500">No hay coincidencias.</p>`);
				}
				$$renderer.push(`<!--]--></div> <!--[-->`);
				const each_array_1 = ensure_array_like(seleccion);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let id = each_array_1[$$index_1];
					$$renderer.push(`<input type="hidden" name="alumno"${attr("value", id)}/>`);
				}
				$$renderer.push(`<!--]--> <button type="submit" class="btn-primary"${attr("disabled", !seleccion.length, true)}>Agregar a la lista (${escape_html(seleccion.length)})</button> <p class="text-xs text-gray-600">Cada familia recibe un enlace distinto. Agregar estudiantes no envía mensajes.</p></form></details>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.fueraDePadron) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="card text-amber-800">Hay registros fuera de la matrícula vigente. Se excluyeron de la lista y los conteos.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.autorizaciones.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="card space-y-3"><div class="flex items-center justify-between flex-wrap gap-2"><h3 class="font-semibold">Autorizaciones por estudiante</h3> <a${attr("href", `/institucional/salidas/${stringify(salida().id)}/archivo`)} class="text-sm text-indigo-700">Archivo interno →</a></div> <p class="text-sm">${escape_html(recibidas())} de ${escape_html(data.autorizaciones.length)} documentos recibidos · ${escape_html(data.autorizaciones.length - recibidas())} pendientes</p> <p class="text-sm text-gray-600">Revisá la firma y la identidad del responsable según el circuito del colegio antes de dar por autorizada la participación.</p> `);
				if (data.vigente) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-sm text-gray-600">El enlace admite una sola entrega hasta el final del día de la salida, hora de Córdoba. Si se compartió por error, renovalo para invalidar el anterior.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="divide-y divide-gray-100"><!--[-->`);
				const each_array_2 = ensure_array_like(data.autorizaciones);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let a = each_array_2[$$index_2];
					$$renderer.push(`<div class="py-3 space-y-3"><div class="flex items-center justify-between gap-2 flex-wrap"><div><p class="font-semibold text-sm">${escape_html(a.alumnoNombre)}</p> <p${attr_class(`text-xs ${stringify(a.recibido ? "text-green-700" : "text-amber-800")}`)}>${escape_html(a.recibido ? "Recibido para revisar" : "Sin documento")}
                    ${escape_html(a.documentoSubidoAt ? " · " + new Date(a.documentoSubidoAt).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Cordoba" }) : "")}</p></div> `);
					if (a.recibido) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<a class="text-sm text-indigo-700"${attr("href", `/institucional/salidas/${stringify(salida().id)}/archivo/${stringify(a.id)}?descargar`)}>Descargar documento</a>`);
					} else if (data.vigente) {
						$$renderer.push("<!--[1-->");
						$$renderer.push(`<form action="?/preparar" method="POST" class="flex gap-3 items-center print:hidden"><input type="hidden" name="autorizacion"${attr("value", a.id)}/> <button type="submit" class="btn-secondary text-sm">Preparar enlace</button> <button type="submit" name="renovar" value="1" class="text-sm text-indigo-700">Renovar</button></form>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					if (!a.recibido && data.vigente && form?.enlace?.id === a.id) {
						$$renderer.push("<!--[0-->");
						CompartirFamilia($$renderer, {
							texto: avisoSalida(page.url.origin, form.enlace.token),
							titulo: "Solicitud de autorización firmada",
							destino: a.alumnoNombre
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]--></div></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (salida().cursoMoodleId && ["borrador", "aprobado"].includes(salida().estado)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<details class="card print:hidden"><summary class="cursor-pointer text-sm font-medium">Cerrar o cancelar salida</summary> <form action="?/estado" method="POST" class="mt-3 space-y-3"><label class="flex gap-2 items-start text-sm"><input type="checkbox" required="" name="confirmar" value="1"/>Confirmo el cierre definitivo y la baja de los enlaces de entrega.</label> <div class="flex flex-wrap gap-2">`);
				if (salida().estado === "aprobado") {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button name="estado" value="realizado" class="btn-primary">Marcar realizada</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button name="estado" value="cancelado" class="btn-secondary">Cancelar salida</button></div></form></details>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-BDcOpEuc.js.map
