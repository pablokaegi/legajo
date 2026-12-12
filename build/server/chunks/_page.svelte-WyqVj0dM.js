import { R as head, S as attr, V as escape_html, W as ensure_array_like, T as attr_class, K as derived } from './dev-CzbBizsw.js';
import { b as beforeNavigate, a as afterNavigate } from './client-CjotbwSA.js';
import { i as inicioDiciembre, n as notaDeOrigen, v as validarCambio, b as estadoNucleo, f as vacia } from './nucleos2-CZWU0lsU.js';
import { R as ReglasCordoba } from './ReglasCordoba-DFJjmjCP.js';
import './internal-CcZadT9T.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';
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
import 'zod';
import 'node:crypto';

//#region src/routes/cursos/[id]/evaluaciones/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const tipos = {
			oral: "Lección oral",
			evaluacion: "Evaluación",
			moodle: "Moodle"
		};
		const campos = [
			{
				id: "inicial",
				titulo: "Nota inicial",
				corto: "Inicial"
			},
			{
				id: "r1",
				titulo: "Recuperatorio 1",
				corto: "Rec. 1"
			},
			{
				id: "r2",
				titulo: "Recuperatorio 2",
				corto: "Rec. 2"
			},
			{
				id: "coloquio",
				titulo: "Coloquio de diciembre",
				corto: "Dic."
			},
			{
				id: "febrero",
				titulo: "Coloquio de febrero",
				corto: "Feb."
			}
		];
		const dia = (s) => s.split("-").reverse().join("/");
		const pendiente = (n) => n !== null && n >= 1 && n < 7;
		const curso = derived(() => "/cursos/" + data.curso.id);
		const ruta = derived(() => curso() + "/evaluaciones");
		const consulta = derived(() => "?anio=" + data.anio + "&docente=" + data.docente);
		const enlace = (id) => ruta() + consulta() + "&columna=" + id + "#notas";
		const editable = derived(() => data.editable && data.docente > 0);
		const columna = derived(() => data.columnas.find((c) => c.id === data.seleccion));
		const nueva = derived(() => editable() && data.seleccion === 0);
		const limite = derived(() => data.hoy.startsWith(data.anio + "-") ? data.hoy : data.anio + "-12-31");
		const diciembreAbierto = derived(() => data.hoy >= inicioDiciembre(data.anio));
		const febreroAbierto = derived(() => data.hoy >= data.anio + 1 + "-02-01");
		let tipo = derived(() => columna()?.tipo ?? "evaluacion");
		let etapa = derived(() => columna()?.etapa ?? 1);
		let fecha = derived(() => columna()?.fecha ?? limite());
		let nucleo = derived(() => columna()?.nucleo ?? "");
		let itemId = derived(() => columna()?.itemId ?? null);
		const moodle = derived(() => tipo() === "moodle");
		const importar = derived(() => nueva() && moodle());
		let anioConsulta = void 0;
		let docenteConsulta = void 0;
		const cambiaAnio = derived(() => anioConsulta !== void 0 && anioConsulta !== data.anio);
		const otraConsulta = derived(() => cambiaAnio() || docenteConsulta !== void 0 && docenteConsulta !== data.docente);
		let cambios = {};
		let confirmaColoquio = false;
		let ocupado = false;
		let fallo = derived(() => form?.mensaje ?? "");
		let busqueda = "";
		const normalizar = (s) => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
		const claveNucleo = (s) => normalizar(s).replace(/\s+/g, " ");
		const repetido = derived(() => nueva() && data.columnas.some((c) => claveNucleo(c.nucleo) === claveNucleo(nucleo())));
		const grupos = derived(() => {
			const mapa = /* @__PURE__ */ new Map();
			for (const c of data.columnas) {
				const clave = c.nucleo.trim().toLocaleLowerCase("es");
				if (!mapa.has(clave)) mapa.set(clave, []);
				mapa.get(clave).push(c);
			}
			return Array.from(mapa.values());
		});
		const alumnos = derived(() => {
			const nombres = /* @__PURE__ */ new Map();
			for (const a of data.alumnos) nombres.set(a.nombre, (nombres.get(a.nombre) ?? 0) + 1);
			return data.alumnos.map((a) => ({
				...a,
				nombre: (nombres.get(a.nombre) ?? 0) > 1 ? a.nombre + " · ID " + a.id : a.nombre
			}));
		});
		const visibles = derived(() => alumnos().filter((a) => normalizar(a.nombre).includes(normalizar(busqueda))));
		function preparar(a) {
			const previa = columna()?.filas[a.id];
			const bloqueada = !!previa?.bloqueada;
			const edicion = cambios[a.id];
			const texto = (k) => edicion?.[k] ?? String(previa?.[k] ?? "");
			function valor(k) {
				const dato = texto(k).trim();
				if (!dato) return null;
				return /^(?:[1-9]|10)$/.test(dato) ? Number(dato) : NaN;
			}
			const notas = {
				inicial: valor("inicial"),
				r1: valor("r1"),
				r2: valor("r2"),
				coloquio: valor("coloquio"),
				febrero: valor("febrero"),
				ausente: edicion?.ausente ?? previa?.ausente ?? false
			};
			const origen = previa?.origen ?? null;
			const valorar = !bloqueada && moodle() && origen !== null && notaDeOrigen(origen) === null;
			const modificada = campos.some(({ id }) => notas[id] !== (previa?.[id] ?? null)) || notas.ausente !== (previa?.ausente ?? false);
			const cambiaColoquio = notas.coloquio !== (previa?.coloquio ?? null) || notas.febrero !== (previa?.febrero ?? null);
			const sinInicial = notas.inicial === null && (!moodle() || origen === null);
			const cerrado = previa?.coloquio != null || previa?.febrero != null;
			const puede = {
				inicial: !notas.ausente && (!moodle() || valorar),
				r1: pendiente(notas.inicial),
				r2: pendiente(notas.r1) && (!cerrado && notas.coloquio === null && notas.febrero === null || previa?.r2 != null),
				coloquio: diciembreAbierto() && pendiente(notas.r2 ?? notas.r1) && (previa?.febrero == null || previa?.coloquio != null),
				febrero: febreroAbierto() && pendiente(notas.coloquio ?? notas.r2 ?? notas.r1)
			};
			function habilitado(k) {
				if (bloqueada) return false;
				if (k === "inicial") return puede.inicial;
				if (k === "coloquio" && !diciembreAbierto() || k === "febrero" && !febreroAbierto()) return false;
				return puede[k] || texto(k) !== "";
			}
			const error = campos.some(({ id }) => Number.isNaN(notas[id])) ? "Usá números enteros del 1 al 10." : validarCambio(previa ?? vacia, notas, true);
			const resultado = error || bloqueada ? null : !modificada && previa ? previa : estadoNucleo(notas);
			return {
				...a,
				notas,
				origen,
				previa,
				bloqueada,
				valorar,
				texto,
				modificada,
				cambiaColoquio,
				sinInicial,
				habilitado,
				error,
				resultado
			};
		}
		const filas = derived(() => alumnos().map(preparar));
		const errores = derived(() => !importar() && filas().some((f) => f.error));
		const conNota = derived(() => filas().filter((f) => f.resultado?.vigente != null).length);
		const confirmar = derived(() => !importar() && filas().some((f) => f.cambiaColoquio));
		const modificadas = derived(() => filas().filter((f) => f.modificada).length);
		const sucia = derived(() => editable() && (modificadas() > 0 || nueva() && (nucleo() !== "" || tipo() !== "evaluacion" || itemId() !== null || etapa() !== 1 || fecha() !== limite())));
		const puedeGuardar = derived(() => editable() && !otraConsulta() && alumnos().length > 0 && !repetido() && !errores() && true && (nueva() || !!columna()) && (!confirmar() || confirmaColoquio) && nucleo().trim().length >= 2 && nucleo().trim().length <= 90 && (!importar() || !!itemId()) && !!fecha() && fecha() <= limite() && fecha() >= data.anio + "-01-01");
		const sincronizar = derived(() => data.sincroniza && !moodle() && conNota() > 0);
		const datos = derived(() => ({
			id: columna()?.id ?? 0,
			revision: columna()?.revision ?? 0,
			docente: data.docente,
			anio: data.anio,
			tipo: tipo(),
			etapa: etapa(),
			fecha: fecha(),
			nucleo: nucleo().trim(),
			itemId: moodle() ? itemId() : null,
			enviar: false,
			confirmaColoquio: confirmar() && confirmaColoquio,
			filas: filas().map((f) => ({
				id: f.id,
				...f.notas,
				origen: moodle() ? f.origen : null
			}))
		}));
		function cambiarTipo(siguiente) {
			if (siguiente === tipo()) return;
			if ((modificadas() || nucleo() || etapa() !== 1 || fecha() !== limite() || itemId() !== null) && !window.confirm("Al cambiar de tipo se reinicia la columna y se descartan los datos sin guardar. ¿Querés continuar?")) return;
			cambios = {};
			confirmaColoquio = false;
			etapa(1);
			fecha(limite());
			nucleo("");
			itemId(null);
			tipo(siguiente);
		}
		beforeNavigate(({ cancel, willUnload }) => {
			if (sucia() && (willUnload || !window.confirm("Si salís perdés los cambios sin guardar. ¿Querés continuar?"))) cancel();
		});
		afterNavigate(() => {
			cambios = {};
			confirmaColoquio = false;
			busqueda = "";
			anioConsulta = void 0;
			docenteConsulta = void 0;
			tipo(columna()?.tipo ?? "evaluacion");
			nucleo(columna()?.nucleo ?? "");
			etapa(columna()?.etapa ?? 1);
			fecha(columna()?.fecha ?? limite());
			itemId(columna()?.itemId ?? null);
		});
		head("ix1p8c", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Notas sumativas · ${escape_html(data.curso.nombre)} — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="planilla svelte-ix1p8c"><header><div class="linea svelte-ix1p8c"><a${attr("href", curso())} class="svelte-ix1p8c">← Volver al curso</a> `);
		if (data.docente) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", curso() + "/promedio" + consulta())} class="svelte-ix1p8c">Notas y promedio →</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <p class="materia svelte-ix1p8c">${escape_html(data.curso.nombre)}</p> <div class="linea svelte-ix1p8c"><h1 class="svelte-ix1p8c">Notas sumativas</h1> `);
		if (!editable()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="marca svelte-ix1p8c">Solo lectura</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></header> <form method="GET"${attr("action", ruta())} class="filtros svelte-ix1p8c"><label class="svelte-ix1p8c">Docente <select name="docente"${attr("disabled", !data.docentes.length || cambiaAnio() || ocupado, true)} class="svelte-ix1p8c">`);
		if (!data.docente) {
			$$renderer.push("<!--[0-->");
			$$renderer.option({
				disabled: true,
				selected: true
			}, ($$renderer) => {
				$$renderer.push(`Sin registros`);
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><!--[-->`);
		const each_array = ensure_array_like(data.docentes);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let d = each_array[$$index];
			$$renderer.option({
				value: d.id,
				selected: d.id === data.docente
			}, ($$renderer) => {
				$$renderer.push(`${escape_html(d.nombre)}`);
			});
		}
		$$renderer.push(`<!--]--></select></label> <label class="svelte-ix1p8c">Ciclo lectivo <input type="number" min="2000"${attr("max", data.hoy.slice(0, 4))} name="anio"${attr("value", data.anio)} required=""${attr("disabled", ocupado, true)} class="svelte-ix1p8c"/></label> <button${attr("disabled", ocupado, true)} class="svelte-ix1p8c">Consultar</button> `);
		if (otraConsulta()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="ayuda svelte-ix1p8c">Consultá para cambiar la planilla o restablecé los filtros antes de guardar. Al cambiar de año se actualiza la lista de docentes.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></form> `);
		if (data.docente) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="panel svelte-ix1p8c"><div class="linea svelte-ix1p8c"><div><h2 class="svelte-ix1p8c">Por núcleo de aprendizaje</h2> <p class="ayuda svelte-ix1p8c">${escape_html(alumnos().length)} estudiantes · ${escape_html(data.columnas.length)} columnas</p></div> `);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				if (nueva()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="button" class="svelte-ix1p8c">Nueva columna ↓</button>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<a class="boton svelte-ix1p8c"${attr("href", enlace(0))}>+ Nueva columna</a>`);
				}
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (data.columnas.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="ayuda svelte-ix1p8c">Elegí el encabezado de una columna para ${escape_html(editable() ? "cargar o revisar" : "consultar")} las notas y recuperatorios de ese núcleo.</p> <input class="buscar svelte-ix1p8c" type="search" placeholder="Buscar estudiante en el resumen" aria-label="Buscar estudiante en el resumen"${attr("value", busqueda)}/> <div class="tabla matriz svelte-ix1p8c"><table aria-label="Notas vigentes por núcleo de aprendizaje" class="svelte-ix1p8c"><thead class="svelte-ix1p8c"><tr class="svelte-ix1p8c"><th scope="col" class="fijo svelte-ix1p8c" rowspan="2">Estudiante</th><!--[-->`);
				const each_array_1 = ensure_array_like(grupos());
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let grupo = each_array_1[$$index_1];
					$$renderer.push(`<th scope="colgroup"${attr("colspan", grupo.length)} class="svelte-ix1p8c">${escape_html(grupo[0].nucleo)}</th>`);
				}
				$$renderer.push(`<!--]--></tr><tr class="svelte-ix1p8c"><!--[-->`);
				const each_array_2 = ensure_array_like(grupos());
				for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
					let grupo = each_array_2[$$index_3];
					$$renderer.push(`<!--[-->`);
					const each_array_3 = ensure_array_like(grupo);
					for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
						let c = each_array_3[$$index_2];
						$$renderer.push(`<th scope="col"${attr_class("svelte-ix1p8c", void 0, { "activa": data.seleccion === c.id })}>`);
						if (data.seleccion === c.id) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<button type="button" class="svelte-ix1p8c">${escape_html(tipos[c.tipo])} ↓<small class="svelte-ix1p8c">${escape_html(dia(c.fecha))} · Etapa ${escape_html(c.etapa)}</small></button>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<a${attr("href", enlace(c.id))} class="svelte-ix1p8c">${escape_html(tipos[c.tipo])}<small class="svelte-ix1p8c">${escape_html(dia(c.fecha))} · Etapa ${escape_html(c.etapa)}</small></a>`);
						}
						$$renderer.push(`<!--]--></th>`);
					}
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]--></tr></thead><tbody class="svelte-ix1p8c">`);
				const each_array_4 = ensure_array_like(visibles());
				if (each_array_4.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index_6 = 0, $$length = each_array_4.length; $$index_6 < $$length; $$index_6++) {
						let a = each_array_4[$$index_6];
						$$renderer.push(`<tr class="svelte-ix1p8c"><th scope="row" class="fijo svelte-ix1p8c">${escape_html(a.nombre)}</th><!--[-->`);
						const each_array_5 = ensure_array_like(grupos());
						for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
							let grupo = each_array_5[$$index_5];
							$$renderer.push(`<!--[-->`);
							const each_array_6 = ensure_array_like(grupo);
							for (let $$index_4 = 0, $$length = each_array_6.length; $$index_4 < $$length; $$index_4++) {
								let c = each_array_6[$$index_4];
								const fila = c.filas[a.id];
								$$renderer.push(`<td${attr_class("svelte-ix1p8c", void 0, { "activa": data.seleccion === c.id })}><b${attr_class("svelte-ix1p8c", void 0, { "baja": !fila?.bloqueada && pendiente(fila?.vigente) })}>${escape_html(fila?.bloqueada ? "—" : fila?.vigente ?? "—")}</b> <small class="svelte-ix1p8c">${escape_html(fila?.bloqueada ? "Revisar origen en Moodle" : fila?.estado || "Sin nota")}</small></td>`);
							}
							$$renderer.push(`<!--]-->`);
						}
						$$renderer.push(`<!--]--></tr>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<tr class="svelte-ix1p8c"><td${attr("colspan", data.columnas.length + 1)} class="svelte-ix1p8c">${escape_html(busqueda ? "No hay coincidencias." : "No hay estudiantes en la matrícula.")}</td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="ayuda svelte-ix1p8c">Todavía no hay notas sumativas para este docente y ciclo. `);
				if (editable()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`Creá una columna por cada evaluación, lección oral o actividad de Moodle que quieras seguir.`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></p>`);
			}
			$$renderer.push(`<!--]--></section>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="panel svelte-ix1p8c">Todavía no hay docentes con evaluaciones en este curso y ciclo.</p>`);
		}
		$$renderer.push(`<!--]--> `);
		ReglasCordoba($$renderer);
		$$renderer.push(`<!----> `);
		if (nueva() || columna()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<form method="POST" id="notas" class="panel svelte-ix1p8c"${attr("aria-busy", ocupado)}><p class="ayuda svelte-ix1p8c">${escape_html(data.docentes.find((d) => d.id === data.docente)?.nombre)} · Ciclo ${escape_html(data.anio)}</p> `);
			if (fallo()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="error aviso svelte-ix1p8c" role="alert" tabindex="-1">${escape_html(fallo())}</div>`);
			} else if (data.guardado && !sucia()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<div class="info aviso svelte-ix1p8c" role="status">${escape_html(data.guardado)}</div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="linea svelte-ix1p8c"><h2 class="svelte-ix1p8c">${escape_html(nueva() ? "Nueva columna" : nucleo())}</h2> `);
			if (sucia()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="marca pendiente svelte-ix1p8c">Cambios sin guardar</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (nueva()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<fieldset class="alta svelte-ix1p8c"${attr("disabled", ocupado, true)}><label class="svelte-ix1p8c">Tipo `);
				$$renderer.select({
					value: tipo(),
					onchange: (e) => {
						cambiarTipo(e.currentTarget.value);
						e.currentTarget.value = tipo();
					},
					class: ""
				}, ($$renderer) => {
					$$renderer.option({ value: "evaluacion" }, ($$renderer) => {
						$$renderer.push(`Evaluación`);
					});
					$$renderer.option({ value: "oral" }, ($$renderer) => {
						$$renderer.push(`Lección oral`);
					});
					$$renderer.option({ value: "moodle" }, ($$renderer) => {
						$$renderer.push(`Moodle`);
					});
				}, "svelte-ix1p8c");
				$$renderer.push(`</label> <label class="svelte-ix1p8c">Etapa `);
				$$renderer.select({
					value: etapa(),
					class: ""
				}, ($$renderer) => {
					$$renderer.option({ value: 1 }, ($$renderer) => {
						$$renderer.push(`1.ª etapa`);
					});
					$$renderer.option({ value: 2 }, ($$renderer) => {
						$$renderer.push(`2.ª etapa`);
					});
				}, "svelte-ix1p8c");
				$$renderer.push(`</label> <label class="svelte-ix1p8c">Fecha <input type="date"${attr("min", data.anio + "-01-01")}${attr("max", limite())} required=""${attr("value", fecha())} class="svelte-ix1p8c"/></label> <label class="nucleo svelte-ix1p8c">Núcleo de aprendizaje <input type="text"${attr("value", nucleo())} minlength="2" maxlength="90" required="" placeholder="Ej. Comparar caudales y justificar las unidades"${attr("aria-invalid", repetido())} class="svelte-ix1p8c"/> `);
				if (repetido()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="error svelte-ix1p8c" role="alert">Ya hay una columna para este núcleo. Abrila en el resumen o precisá otro aprendizaje.</span>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<span class="ayuda svelte-ix1p8c">Una columna por núcleo. Indicá el aprendizaje que se recuperaría si queda pendiente.</span>`);
				}
				$$renderer.push(`<!--]--></label> `);
				if (importar()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<label class="actividad svelte-ix1p8c">Actividad de Moodle `);
					$$renderer.select({
						required: true,
						value: itemId(),
						class: ""
					}, ($$renderer) => {
						$$renderer.option({
							value: null,
							disabled: true
						}, ($$renderer) => {
							$$renderer.push(`Elegí una actividad sin vincular`);
						});
						$$renderer.push(`<!--[-->`);
						const each_array_7 = ensure_array_like(data.catalogo);
						for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
							let i = each_array_7[$$index_7];
							$$renderer.option({ value: i.id }, ($$renderer) => {
								$$renderer.push(`${escape_html(i.nombre)} · #${escape_html(i.id)}`);
							});
						}
						$$renderer.push(`<!--]-->`);
					}, "svelte-ix1p8c");
					$$renderer.push(`</label> <p class="ayuda actividad svelte-ix1p8c">${escape_html(data.catalogo.length ? "Guardá la columna para traer las notas iniciales. Después podrás cargar las recuperaciones en Legajo." : "No hay actividades disponibles para vincular. Revisá las actividades ya vinculadas y la conexión con Moodle.")}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></fieldset>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="subtitulo svelte-ix1p8c">${escape_html(tipos[tipo()])} · ${escape_html(dia(fecha()))} · Etapa ${escape_html(etapa())}${escape_html(moodle() ? " · Actividad #" + itemId() : "")}</p>`);
			}
			$$renderer.push(`<!--]--> `);
			if (!importar()) {
				$$renderer.push("<!--[0-->");
				if (moodle()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="aviso info svelte-ix1p8c">La nota inicial viene de Moodle. Si el valor es 0 o tiene decimales, el docente define su valoración entera. Las recuperaciones se guardan en Legajo y conservan la nota original en Moodle.</p> `);
					if (filas().some((f) => f.bloqueada)) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="aviso pendiente svelte-ix1p8c">Las filas marcadas «Revisar origen en Moodle» conservan su historial. Podés guardar las demás mientras se revisan las diferencias.</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <p class="ayuda svelte-ix1p8c">Guía numérica para secundaria común. Notas enteras del 1 al 10. Por debajo de 7 se habilita la recuperación del núcleo. Las correcciones deben conservar las notas posteriores.</p> <p class="ayuda svelte-ix1p8c">La planilla admite coloquios a partir del ${escape_html(dia(inicioDiciembre(data.anio)))} y de febrero de ${escape_html(data.anio + 1)}, respectivamente. Verificá las fechas de tu institución antes de cargarlos.</p> <div class="linea svelte-ix1p8c"><strong>${escape_html(conNota())} de ${escape_html(alumnos().length)} con nota vigente</strong> `);
				if (editable()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="ayuda svelte-ix1p8c">Enter avanza al siguiente estudiante.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="tabla detalle svelte-ix1p8c"><table${attr("aria-label", "Notas y recuperaciones de " + (nucleo() || "la nueva columna"))} class="svelte-ix1p8c"><thead class="svelte-ix1p8c"><tr class="svelte-ix1p8c"><th scope="col" class="fijo svelte-ix1p8c">Estudiante</th><th scope="col" class="svelte-ix1p8c">Ausente</th><!--[-->`);
				const each_array_8 = ensure_array_like(campos);
				for (let $$index_8 = 0, $$length = each_array_8.length; $$index_8 < $$length; $$index_8++) {
					let c = each_array_8[$$index_8];
					$$renderer.push(`<th scope="col" class="svelte-ix1p8c"><abbr${attr("title", c.titulo)} class="svelte-ix1p8c">${escape_html(c.corto)}</abbr></th>`);
				}
				$$renderer.push(`<!--]--><th scope="col" class="svelte-ix1p8c">Vigente</th></tr></thead><tbody class="svelte-ix1p8c">`);
				const each_array_9 = ensure_array_like(filas());
				if (each_array_9.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index_10 = 0, $$length = each_array_9.length; $$index_10 < $$length; $$index_10++) {
						let f = each_array_9[$$index_10];
						$$renderer.push(`<tr${attr_class("svelte-ix1p8c", void 0, {
							"cambiada": f.modificada,
							"invalida": !!f.error
						})}><th scope="row" class="fijo svelte-ix1p8c">${escape_html(f.nombre)} `);
						if (moodle()) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-ix1p8c">Moodle · ${escape_html(f.origen == null ? "Sin nota" : String(f.origen).replace(".", ","))}</small> `);
							if (f.valorar) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<small class="svelte-ix1p8c">Valoración docente</small>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]-->`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (f.error) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="error svelte-ix1p8c">${escape_html(f.error)}</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></th><td class="ausencia svelte-ix1p8c">`);
						if (f.bloqueada) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`—`);
						} else if (editable()) {
							$$renderer.push("<!--[1-->");
							$$renderer.push(`<label class="svelte-ix1p8c"><input type="checkbox"${attr("checked", f.notas.ausente, true)}${attr("disabled", !f.sinInicial && !f.notas.ausente, true)}${attr("aria-label", "Ausente en la instancia inicial · " + f.nombre)} class="svelte-ix1p8c"/> <span class="movil svelte-ix1p8c">Ausente</span></label>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<span class="movil svelte-ix1p8c">Ausente</span>${escape_html(f.notas.ausente ? "Sí" : "No")}`);
						}
						$$renderer.push(`<!--]--></td><!--[-->`);
						const each_array_10 = ensure_array_like(campos);
						for (let $$index_9 = 0, $$length = each_array_10.length; $$index_9 < $$length; $$index_9++) {
							let c = each_array_10[$$index_9];
							$$renderer.push(`<td class="svelte-ix1p8c"><span class="movil svelte-ix1p8c">${escape_html(c.corto)}</span> `);
							if (editable() && f.habilitado(c.id)) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<input type="text" inputmode="numeric" enterkeyhint="next" autocomplete="off" pattern="[1-9]|10"${attr("data-campo", c.id)}${attr("aria-label", c.titulo + " · " + f.nombre)}${attr("aria-invalid", !!f.error)}${attr("disabled", ocupado, true)}${attr("value", f.texto(c.id))} class="svelte-ix1p8c"/>`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<span class="lectura svelte-ix1p8c">${escape_html(f.notas[c.id] ?? "—")}</span>`);
							}
							$$renderer.push(`<!--]--></td>`);
						}
						$$renderer.push(`<!--]--><td class="resultado svelte-ix1p8c"><span class="movil svelte-ix1p8c">Vigente</span> <b${attr_class("svelte-ix1p8c", void 0, { "baja": pendiente(f.resultado?.vigente ?? null) })}>${escape_html(f.resultado?.vigente ?? "—")}</b> <small class="svelte-ix1p8c">${escape_html(f.bloqueada ? "Revisar origen en Moodle" : f.resultado?.estado ?? "Revisar")}</small> `);
						if (f.modificada) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-ix1p8c">Sin guardar</small>`);
						} else if (f.previa?.sync) {
							$$renderer.push("<!--[1-->");
							$$renderer.push(`<small class="svelte-ix1p8c">${escape_html(f.previa.sync)}</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></td></tr>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<tr class="svelte-ix1p8c"><td colspan="8" class="svelte-ix1p8c">No hay estudiantes en la matrícula.</td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (editable()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<input name="datos" type="hidden"${attr("value", JSON.stringify(datos()))} class="svelte-ix1p8c"/> `);
				if (confirmar()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<label class="confirmacion svelte-ix1p8c"><input type="checkbox"${attr("checked", confirmaColoquio, true)} required=""${attr("disabled", ocupado, true)} class="svelte-ix1p8c"/> <span>Confirmo que concluyeron las instancias de recuperación y que corresponde el coloquio por este núcleo pendiente para cada estudiante con cambios en diciembre o febrero.</span></label>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (sincronizar()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="ayuda svelte-ix1p8c">Al sincronizar, Legajo envía la nota vigente de este núcleo a una columna propia en Moodle.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="acciones svelte-ix1p8c">`);
				if (otraConsulta()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p role="status" class="error svelte-ix1p8c">Revisá la consulta de docente y ciclo antes de guardar.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (errores()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p role="alert" class="error svelte-ix1p8c">Revisá las filas marcadas antes de guardar.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button type="submit"${attr("disabled", !puedeGuardar(), true)}${attr_class("svelte-ix1p8c", void 0, { "secundario": sincronizar() })}>${escape_html(importar() ? "Guardar e importar de Moodle" : "Guardar en Legajo")}</button> `);
				if (sincronizar()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="submit" value="sincronizar"${attr("disabled", !puedeGuardar(), true)} class="svelte-ix1p8c">Guardar y sincronizar</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></form>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-WyqVj0dM.js.map
