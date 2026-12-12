import { R as head, S as attr, V as escape_html, W as ensure_array_like, a8 as attr_style, U as stringify, T as attr_class, K as derived } from './dev-CzbBizsw.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { b as beforeNavigate, a as afterNavigate } from './client-CjotbwSA.js';
import { b as estadoPromedio } from './procedimental-CFfMUZKS.js';
import { r as referenciaAnual } from './nucleos2-CZWU0lsU.js';
import { R as ReglasCordoba } from './ReglasCordoba-DFJjmjCP.js';
import './internal-CcZadT9T.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';
import 'zod';
import './db-BSJL7aQ6.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './cursos-Jheg8KQV.js';
import './rest-qugARKMk.js';
import 'drizzle-orm';
import 'node:crypto';

//#region src/routes/cursos/[id]/promedio/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		let borrador = null;
		let guardando = false;
		let abierto = void 0;
		let anioConsulta = void 0;
		const otroAnio = derived(() => anioConsulta !== void 0 && anioConsulta !== data.anio);
		const curso = derived(() => "/cursos/" + data.curso.id);
		const planilla = derived(() => curso() + "/evaluaciones?anio=" + data.anio + "&docente=" + data.docente);
		const editable = derived(() => data.editable && data.docente > 0);
		const criterio = derived(() => borrador ?? data.criterio);
		const periodoValido = derived(() => criterio().desde >= data.anio + "-01-01" && criterio().hasta <= data.anio + "-12-31" && criterio().hasta >= criterio().desde);
		const cambios = derived(() => editable() && (criterio().peso !== data.criterio.peso || criterio().puntuales !== data.criterio.puntuales || criterio().desde !== data.criterio.desde || criterio().hasta !== data.criterio.hasta || criterio().items.length !== data.criterio.items.length || criterio().items.some((id) => !data.criterio.items.includes(id))));
		const catalogo = derived(() => data.sumativas.items);
		const nombres = derived(() => new Map(catalogo().map((i) => [i.id, i.nombre])));
		const ausentes = derived(() => data.criterio.items.filter((id) => !nombres().has(id)));
		const elegidos = derived(() => new Set(criterio().items));
		const sinLectura = derived(() => new Set(data.sumativas.sinLectura));
		const alumnos = derived(() => {
			const repetidos = /* @__PURE__ */ new Map();
			for (const a of data.alumnos) repetidos.set(a.nombre, (repetidos.get(a.nombre) ?? 0) + 1);
			return data.alumnos.map((a) => ({
				...a,
				nombre: (repetidos.get(a.nombre) ?? 0) > 1 ? a.nombre + " · ID " + a.id : a.nombre
			}));
		});
		const filas = derived(() => alumnos().filter((a) => !data.alumno || a.id === data.alumno).map((a) => {
			const notas = data.sumativas.porAlumno[a.id] ?? {};
			const vigentes = data.columnas.map((c) => c.filas[a.id]?.vigente ?? null);
			const requiereMoodle = criterio().items.length > 0 || data.columnas.some((c) => c.tipo === "moodle");
			return {
				...a,
				notas,
				sinLectura: requiereMoodle && sinLectura().has(a.id),
				anual: referenciaAnual(data.columnas, a.id),
				...estadoPromedio(a.registros, notas, criterio(), vigentes)
			};
		}));
		const cantidad = derived(() => criterio().items.length + data.columnas.length);
		const completos = derived(() => filas().filter((a) => a.final !== null).length);
		const errorLectura = derived(() => filas().some((a) => a.sinLectura));
		const formato = new Intl.NumberFormat("es-AR", {
			maximumFractionDigits: 2,
			minimumFractionDigits: 2
		});
		const nota = (n) => n == null ? "—" : formato.format(n);
		const fecha = (s) => s.split("-").reverse().join("/");
		const escala = (valor) => valor === null ? "—" : valor + "/5";
		beforeNavigate(({ cancel, willUnload }) => {
			if (cambios() && (willUnload || !window.confirm("Si salís se perderán los cambios del promedio. ¿Querés salir?"))) cancel();
		});
		afterNavigate(() => {
			borrador = null;
			abierto = void 0;
			anioConsulta = void 0;
		});
		function evidencia($$renderer, r) {
			$$renderer.push(`<li class="registro svelte-81antm"><div><strong>${escape_html(fecha(r.fecha))}</strong> · ${escape_html(r.claseId === null ? "Registro puntual" : r.bloque ? "Bloque " + r.bloque : "Clase")}</div> <p>Tarea <b>${escape_html(r.tareaCompleta === null ? "—" : r.tareaCompleta ? "Completa" : "No trajo")}</b> · Participación <b>${escape_html(escala(r.participacion))}</b></p> <p class="ayuda svelte-81antm">Trabajo áulico ${escape_html(escala(r.trabajoAulico))} · Conducta ${escape_html(escala(r.actitud))}
      · Llegada tarde ${escape_html(r.llegadaTarde === null ? "—" : r.llegadaTarde ? "Sí" : "No")}
      · Celular ${escape_html(r.celular === null ? "—" : r.celular + (r.celular === 1 ? " advertencia" : " advertencias"))}</p></li>`);
		}
		head("81antm", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Promedio · ${escape_html(data.curso.nombre)} — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="promedio svelte-81antm"><header><div class="fila svelte-81antm"><a${attr("href", curso())} class="svelte-81antm">← Volver al curso</a> <a${attr("href", planilla())} class="svelte-81antm">Orales y evaluaciones →</a> `);
		if (data.editable) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", curso() + "/clase")} class="svelte-81antm">Abrir planilla →</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <h1 class="svelte-81antm">Promedio orientativo</h1> <p>${escape_html(data.curso.nombre)}</p></header> `);
		ReglasCordoba($$renderer);
		$$renderer.push(`<!----> <form method="GET" class="filtros svelte-81antm"><label class="svelte-81antm">Docente <select name="docente" required=""${attr("disabled", !data.docentes.length || otroAnio(), true)} class="svelte-81antm">`);
		if (!data.docente) {
			$$renderer.push("<!--[0-->");
			$$renderer.option({
				value: "",
				selected: true,
				disabled: true,
				class: ""
			}, ($$renderer) => {
				$$renderer.push(`Elegí docente`);
			}, "svelte-81antm");
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><!--[-->`);
		const each_array = ensure_array_like(data.docentes);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let d = each_array[$$index];
			$$renderer.option({
				value: d.id,
				selected: data.docente === d.id,
				class: ""
			}, ($$renderer) => {
				$$renderer.push(`${escape_html(d.nombre)}`);
			}, "svelte-81antm");
		}
		$$renderer.push(`<!--]--></select></label> <label class="svelte-81antm">Año <input type="number" name="anio" min="2000"${attr("max", hoyDeClase().slice(0, 4))}${attr("value", data.anio)} required="" class="svelte-81antm"/></label> <label class="svelte-81antm">Estudiante <select name="alumno" class="svelte-81antm">`);
		$$renderer.option({
			value: "",
			selected: !data.alumno,
			class: ""
		}, ($$renderer) => {
			$$renderer.push(`Todo el curso`);
		}, "svelte-81antm");
		$$renderer.push(`<!--[-->`);
		const each_array_1 = ensure_array_like(alumnos());
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let a = each_array_1[$$index_1];
			$$renderer.option({
				value: a.id,
				selected: data.alumno === a.id,
				class: ""
			}, ($$renderer) => {
				$$renderer.push(`${escape_html(a.nombre)}`);
			}, "svelte-81antm");
		}
		$$renderer.push(`<!--]--></select></label> <button${attr("disabled", guardando, true)} class="svelte-81antm">Consultar</button> `);
		if (otroAnio()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="ayuda svelte-81antm">Al cambiar de año se vuelve a consultar la lista de docentes.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></form> `);
		if (!data.docente) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="panel svelte-81antm">${escape_html(data.docentes.length ? "Elegí un docente para consultar sus promedios." : "Todavía no hay docentes con registros para este curso y año.")}</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<form method="POST" class="panel configuracion svelte-81antm"><div class="fila svelte-81antm"><h2 class="svelte-81antm">Seguimiento del curso</h2> `);
			if (!editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="etiqueta svelte-81antm">Solo lectura</span>`);
			} else if (cambios()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<span class="etiqueta pendiente svelte-81antm">Cambios sin guardar</span>`);
			} else if (data.revision === 0) {
				$$renderer.push("<!--[2-->");
				$$renderer.push(`<span class="etiqueta svelte-81antm">Pesos iniciales</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="pesos svelte-81antm"><div class="svelte-81antm">Procedimental <b class="svelte-81antm">${escape_html(criterio().peso)} %</b></div> <div class="svelte-81antm">Sumativa <b class="svelte-81antm">${escape_html(100 - criterio().peso)} %</b></div></div> <div class="barra svelte-81antm"${attr_style("", { "--peso": criterio().peso + "%" })}>`);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<input type="range" min="0" max="100" step="1"${attr("value", criterio().peso)}${attr("disabled", guardando, true)} aria-label="Peso de la nota procedimental"${attr("aria-valuetext", `${stringify(criterio().peso)} % procedimental, ${stringify(100 - criterio().peso)} % sumativa`)} class="svelte-81antm"/>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="bloques svelte-81antm"><section class="svelte-81antm"><h3 class="svelte-81antm">Procedimental</h3> <p class="ayuda svelte-81antm">Cada tarea completa suma 5 puntos y cada participación aporta de 1 a 5. El total se convierte a una nota sobre 10.</p> `);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="fechas svelte-81antm"><label class="svelte-81antm">Desde <input type="date"${attr("min", `${stringify(data.anio)}-01-01`)}${attr("max", `${stringify(data.anio)}-12-31`)}${attr("value", criterio().desde)}${attr("disabled", guardando, true)} required="" class="svelte-81antm"/></label> <label class="svelte-81antm">Hasta <input type="date"${attr("min", `${stringify(data.anio)}-01-01`)}${attr("max", `${stringify(data.anio)}-12-31`)}${attr("value", criterio().hasta)}${attr("disabled", guardando, true)} required="" class="svelte-81antm"/></label></div> <label class="opcion svelte-81antm"><input type="checkbox"${attr("checked", criterio().puntuales, true)}${attr("disabled", guardando, true)} class="svelte-81antm"/> Incluir registros puntuales</label> `);
				if (!periodoValido()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="alerta svelte-81antm" role="alert">Elegí un período válido dentro de ${escape_html(data.anio)}.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p>${escape_html(fecha(criterio().desde))} al ${escape_html(fecha(criterio().hasta))}</p> <p>${escape_html(criterio().puntuales ? "Clases y registros puntuales" : "Solo planillas de clase")}</p>`);
			}
			$$renderer.push(`<!--]--> <p class="ayuda svelte-81antm">Las fechas solo filtran la parte procedimental. Trabajo áulico, conducta, tardanzas y advertencias se muestran sin modificar la nota.</p></section> <section class="svelte-81antm"><h3 class="svelte-81antm">Sumativa · Legajo y Moodle</h3> <a${attr("href", planilla())} class="svelte-81antm">${escape_html(data.columnas.length)} núcleos del ciclo · ${escape_html(editable() ? "Cargar notas" : "Consultar notas")}</a> <p class="ayuda svelte-81antm">Cada núcleo aporta su última nota una sola vez. Las actividades adicionales de Moodle que marques también aportan una nota sobre 10 al promedio orientativo.</p> `);
			if (data.columnas.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<ul class="catalogo svelte-81antm"><!--[-->`);
				const each_array_2 = ensure_array_like(data.columnas);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let c = each_array_2[$$index_2];
					$$renderer.push(`<li class="svelte-81antm"><a${attr("href", planilla() + "&columna=" + c.id + "#notas")} class="svelte-81antm">${escape_html(c.nucleo)}</a> · ${escape_html(c.tipo === "oral" ? "Oral" : c.tipo === "moodle" ? "Moodle" : "Evaluación")}</li>`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <h3 class="svelte-81antm">Otras actividades de Moodle</h3> `);
			if (ausentes().length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="alerta svelte-81antm">Hay evaluaciones guardadas fuera del catálogo actual. ${escape_html(editable() ? "Se conservan hasta que las destildes." : "No se puede calcular la sumativa mientras falten.")}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="catalogo svelte-81antm"><!--[-->`);
				const each_array_3 = ensure_array_like(ausentes());
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let id = each_array_3[$$index_3];
					$$renderer.push(`<label class="opcion perdida svelte-81antm"><input type="checkbox"${attr("checked", elegidos().has(id), true)}${attr("disabled", guardando, true)} class="svelte-81antm"/> Actividad #${escape_html(id)} · No disponible</label>`);
				}
				$$renderer.push(`<!--]--> <!--[-->`);
				const each_array_4 = ensure_array_like(catalogo());
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let item = each_array_4[$$index_4];
					$$renderer.push(`<label class="opcion svelte-81antm"><input type="checkbox"${attr("checked", elegidos().has(item.id), true)}${attr("disabled", guardando, true)} class="svelte-81antm"/> ${escape_html(item.nombre)}</label>`);
				}
				$$renderer.push(`<!--]--></div> `);
				if (!catalogo().length) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p>${escape_html(errorLectura() ? "No se pudo completar la lectura del catálogo." : "No hay actividades con notas numéricas disponibles.")}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else if (criterio().items.length) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<ul class="catalogo svelte-81antm"><!--[-->`);
				const each_array_5 = ensure_array_like(criterio().items);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let id = each_array_5[$$index_5];
					$$renderer.push(`<li class="svelte-81antm">${escape_html(nombres().get(id) ?? "Actividad #" + id + " · No disponible")}</li>`);
				}
				$$renderer.push(`<!--]--></ul>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (cantidad()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="ayuda svelte-81antm">${escape_html(cantidad())} ${escape_html(cantidad() === 1 ? "nota por estudiante" : "notas por estudiante")}. Si falta una, la sumativa queda pendiente.</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="ayuda svelte-81antm">Agregá una columna en Legajo o elegí una evaluación de Moodle.</p>`);
			}
			$$renderer.push(`<!--]--></section></div> `);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<input type="hidden" name="criterio"${attr("value", JSON.stringify(criterio()))} class="svelte-81antm"/> <input type="hidden" name="docente"${attr("value", data.docente)} class="svelte-81antm"/> <input type="hidden" name="revision"${attr("value", data.revision)} class="svelte-81antm"/> <input type="hidden" name="anio"${attr("value", data.anio)} class="svelte-81antm"/> `);
				if (form?.mensaje) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="alerta svelte-81antm" role="alert">${escape_html(form.mensaje)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (data.guardado && !cambios()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="guardado svelte-81antm" role="status">Criterios guardados para todo el curso.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="fila acciones svelte-81antm"><p class="ayuda svelte-81antm">${escape_html(cambios() ? "Vista previa para todo el curso." : "La configuración se guarda en Legajo.")} Las notas de Moodle se mantienen.</p> `);
				if (cambios()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="button" class="simple svelte-81antm"${attr("disabled", guardando, true)}>Deshacer</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button type="submit"${attr("disabled", !cambios() && data.revision > 0 || !periodoValido(), true)} class="svelte-81antm">${escape_html("Guardar criterios")}</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></form> `);
			if (periodoValido()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="panel resultados svelte-81antm"><div class="arriba svelte-81antm"><div class="fila svelte-81antm"><h2 class="svelte-81antm">Notas por estudiante</h2> `);
				if (cambios()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="etiqueta pendiente svelte-81antm">Vista previa</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> `);
				if (data.alumno) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", `?docente=${stringify(data.docente)}&anio=${stringify(data.anio)}`)} class="svelte-81antm">Ver todo el curso</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (filas().length) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="ayuda svelte-81antm">${escape_html(completos())} de ${escape_html(filas().length)} con promedio orientativo. Tocá un nombre para ver notas y recuperatorios. Un núcleo pendiente requiere seguimiento, aunque el promedio supere 7.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (errorLectura()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="alerta svelte-81antm" role="status">No se pudieron leer todas las notas de Moodle. Las filas con error muestran «Sin lectura». Volvé a consultar para reintentar.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> `);
				if (!filas().length) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="vacio svelte-81antm">No hay estudiantes para esta consulta.</p>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<table class="svelte-81antm"><thead class="svelte-81antm"><tr><th scope="col" class="svelte-81antm">Estudiante</th><th scope="col" class="svelte-81antm"><span class="larga svelte-81antm">Procedimental</span><abbr title="Procedimental" class="svelte-81antm">Proc.</abbr><small class="svelte-81antm">${escape_html(criterio().peso)} %</small></th><th scope="col" class="svelte-81antm"><span class="larga svelte-81antm">Sumativa</span><abbr title="Sumativa" class="svelte-81antm">Sum.</abbr><small class="svelte-81antm">${escape_html(100 - criterio().peso)} %</small></th><th scope="col" class="svelte-81antm">Prom.<small class="svelte-81antm">orientativo</small></th></tr></thead><tbody><!--[-->`);
					const each_array_6 = ensure_array_like(filas());
					for (let $$index_10 = 0, $$length = each_array_6.length; $$index_10 < $$length; $$index_10++) {
						let a = each_array_6[$$index_10];
						const ver = (abierto ?? data.alumno) === a.id;
						$$renderer.push(`<tr${attr_class("svelte-81antm", void 0, { "expandida": ver })}><th scope="row" class="svelte-81antm"><button class="nombre svelte-81antm" type="button"${attr("aria-expanded", ver)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" class="svelte-81antm"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg> ${escape_html(a.nombre)}</button> `);
						if (a.anual.pendientes.length) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="perdida svelte-81antm">Por recuperar · ${escape_html(a.anual.pendientes.length)}</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (a.anual.sinNota.length) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-81antm">Sin nota · ${escape_html(a.anual.sinNota.length)}</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></th><td class="svelte-81antm">${escape_html(nota(a.procedimiento))} `);
						if (a.posibles) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-81antm">${escape_html(a.obtenidos)}/${escape_html(a.posibles)} pts</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></td><td class="svelte-81antm">`);
						if (a.sinLectura) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="perdida svelte-81antm">Sin lectura</small>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`${escape_html(nota(a.sumativa))} `);
							if (cantidad()) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<small class="svelte-81antm">${escape_html(a.notasValidas)}/${escape_html(cantidad())} notas</small>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						}
						$$renderer.push(`<!--]--></td><td class="final svelte-81antm">`);
						if (a.final === null) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-81antm">Pendiente</small>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<b class="svelte-81antm">${escape_html(nota(a.final))}</b>`);
						}
						$$renderer.push(`<!--]--></td></tr> `);
						if (ver) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<tr><td colspan="4" class="detalle svelte-81antm">`);
							if (a.final !== null) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<p>Promedio orientativo <b>${escape_html(nota(a.final))}</b> · ${escape_html(criterio().peso)}% de la procedimental y ${escape_html(100 - criterio().peso)}% de la sumativa. Se calcula sin redondeos intermedios.</p>`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<p><b>Promedio pendiente.</b> `);
								if (criterio().peso > 0 && a.procedimiento === null) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`Faltan registros de tarea o participación.`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (criterio().peso < 100 && a.sumativa === null) {
									$$renderer.push("<!--[0-->");
									if (!cantidad()) {
										$$renderer.push("<!--[0-->");
										$$renderer.push(`Falta registrar una evaluación.`);
									} else if (a.sinLectura) {
										$$renderer.push("<!--[1-->");
										$$renderer.push(`No se pudo leer Moodle.`);
									} else {
										$$renderer.push("<!--[-1-->");
										$$renderer.push(`Faltan calificaciones de Moodle.`);
									}
									$$renderer.push(`<!--]-->`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></p>`);
							}
							$$renderer.push(`<!--]--> `);
							if (data.columnas.length) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<section><h3 class="svelte-81antm">Seguimiento anual por núcleo</h3> <!--[-->`);
								const each_array_7 = ensure_array_like(data.columnas);
								for (let $$index_6 = 0, $$length = each_array_7.length; $$index_6 < $$length; $$index_6++) {
									let c = each_array_7[$$index_6];
									const f = c.filas[a.id];
									$$renderer.push(`<p><a${attr("href", planilla() + "&columna=" + c.id + "#notas")} class="svelte-81antm">${escape_html(c.nucleo)} · Etapa ${escape_html(c.etapa)}</a> · <b>${escape_html(f.estado)}</b> · Vigente ${escape_html(nota(f.vigente))}</p> <p class="ayuda svelte-81antm">Inicial ${escape_html(nota(f.inicial))} · R1 ${escape_html(nota(f.r1))} · R2 ${escape_html(nota(f.r2))} · Dic. ${escape_html(nota(f.coloquio))} · Feb. ${escape_html(nota(f.febrero))}</p>`);
								}
								$$renderer.push(`<!--]--> `);
								if (a.anual.pendientes.length) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<p class="alerta svelte-81antm">Aprendizajes pendientes en ${escape_html(a.anual.pendientes.join(", "))}.</p>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (a.anual.sinNota.length) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<p>Falta valoración en ${escape_html(a.anual.sinNota.join(", "))}.</p>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> `);
								if (!a.anual.ambas) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<p>Faltan registros de una etapa para calcular la referencia anual.</p>`);
								} else if (a.anual.valor !== null) {
									$$renderer.push("<!--[1-->");
									$$renderer.push(`<p>Referencia anual de los núcleos registrados <b>${escape_html(nota(a.anual.valor))}</b>. Verificá que estén todas las valoraciones de ambas etapas. La acreditación requiere revisión institucional.</p>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></section>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> <div class="bloques svelte-81antm"><section class="svelte-81antm"><h3 class="svelte-81antm">Evidencias de clase</h3> `);
							if (a.posibles) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<p>Tareas completas <b>${escape_html(a.hechas)}/${escape_html(a.tareas)}</b> · Participación <b>${escape_html(a.puntos)}/${escape_html(a.participaciones * 5)} pts</b></p> <p>Total <b>${escape_html(a.obtenidos)}/${escape_html(a.posibles)} pts</b> · ${escape_html(nota(a.procedimiento))} sobre 10</p>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (a.excluidas) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<p class="ayuda svelte-81antm">Registros omitidos por ausencia en ${escape_html(data.anio)} · ${escape_html(a.excluidas)}</p>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (a.tomadas.length) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<ul><!--[-->`);
								const each_array_8 = ensure_array_like(a.tomadas);
								for (let $$index_7 = 0, $$length = each_array_8.length; $$index_7 < $$length; $$index_7++) {
									let r = each_array_8[$$index_7];
									evidencia($$renderer, r);
								}
								$$renderer.push(`<!--]--></ul>`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<p class="ayuda svelte-81antm">Sin registros para el período y los criterios elegidos.</p>`);
							}
							$$renderer.push(`<!--]--></section> <section class="svelte-81antm"><h3 class="svelte-81antm">Otras actividades de Moodle</h3> `);
							if (a.sinLectura) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<p class="alerta svelte-81antm">Sin lectura de Moodle para este estudiante.</p>`);
							} else {
								$$renderer.push("<!--[-1-->");
								if (criterio().items.length) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<ul><!--[-->`);
									const each_array_9 = ensure_array_like(criterio().items);
									for (let $$index_8 = 0, $$length = each_array_9.length; $$index_8 < $$length; $$index_8++) {
										let id = each_array_9[$$index_8];
										$$renderer.push(`<li class="actividad svelte-81antm"><span class="svelte-81antm">${escape_html(nombres().get(id) ?? "Actividad #" + id)}</span> <b>${escape_html(!nombres().has(id) ? "No disponible" : a.notas[id] == null ? "Sin nota" : nota(a.notas[id]))}</b></li>`);
									}
									$$renderer.push(`<!--]--></ul>`);
								} else {
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<p class="ayuda svelte-81antm">Sin evaluaciones elegidas.</p>`);
								}
								$$renderer.push(`<!--]--> `);
								if (catalogo().some((i) => !elegidos().has(i.id))) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<details><summary class="svelte-81antm">Actividades fuera del cálculo</summary> <ul><!--[-->`);
									const each_array_10 = ensure_array_like(catalogo().filter((i) => !elegidos().has(i.id)));
									for (let $$index_9 = 0, $$length = each_array_10.length; $$index_9 < $$length; $$index_9++) {
										let item = each_array_10[$$index_9];
										$$renderer.push(`<li class="actividad svelte-81antm"><span class="svelte-81antm">${escape_html(item.nombre)}</span> <b>${escape_html(a.notas[item.id] == null ? "Sin nota" : nota(a.notas[item.id]))}</b></li>`);
									}
									$$renderer.push(`<!--]--></ul></details>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							}
							$$renderer.push(`<!--]--></section></div></td></tr>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--></tbody></table>`);
				}
				$$renderer.push(`<!--]--></section>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="panel svelte-81antm">Corregí las fechas para ver las notas.</p>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DrWConCD.js.map
