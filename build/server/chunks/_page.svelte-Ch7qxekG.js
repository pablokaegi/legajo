import { R as head, S as attr, U as stringify, V as escape_html, W as ensure_array_like, K as derived, Y as run, T as attr_class } from './dev-A6DtAQtt.js';
import { b as beforeNavigate } from './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/lib/components/PlanillaClase.svelte
function PlanillaClase($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { alumnos, curso, fecha, inicial, existente, ocupado } = $$props;
		const puntos = [
			1,
			2,
			3,
			4,
			5
		].map((n) => [n, String(n)]);
		const criterios = [
			{
				campo: "tarea",
				nombre: "Tarea",
				base: "Completa",
				opciones: [[false, "No trajo"], [true, "Completa"]]
			},
			{
				campo: "participacion",
				nombre: "Participación",
				base: "5 de 5",
				opciones: puntos
			},
			{
				campo: "trabajo",
				nombre: "Trabajo áulico",
				base: "5 de 5",
				opciones: puntos
			},
			{
				campo: "conducta",
				nombre: "Conducta",
				base: "5 de 5",
				opciones: puntos
			},
			{
				campo: "celular",
				nombre: "Uso del celular",
				base: "0 advertencias",
				opciones: [
					[0, "0"],
					[1, "1"],
					[2, "2"],
					[3, "3"]
				]
			},
			{
				campo: "tarde",
				nombre: "Llegada tarde",
				base: "En horario",
				opciones: [[true, "Tarde"], [false, "En horario"]]
			}
		];
		function iniciar() {
			const guardadas = new Map(existente?.filas.map((f) => [f.id, f]));
			return alumnos.map((a) => {
				const anterior = guardadas.get(a.id);
				return {
					id: a.id,
					incluir: !a.ausente && (anterior?.incluir ?? !existente),
					trabajo: anterior?.trabajo ?? 5,
					conducta: anterior?.conducta ?? 5,
					tarea: anterior?.tarea ?? true,
					participacion: anterior?.participacion ?? 5,
					celular: anterior?.celular ?? 0,
					tarde: a.tarde || (anterior?.tarde ?? false)
				};
			});
		}
		let filas = run(iniciar);
		let activos = run(() => [...existente?.activos ?? criterios.map((c) => c.campo)]);
		let grupo = run(() => filas.filter((f) => f.incluir && inicial.includes(f.id)).map((f) => f.id));
		let cambios = {};
		let filtro = "";
		let confirmado = false;
		const visibles = derived(() => criterios.filter((c) => activos.includes(c.campo)));
		const puntua = derived(() => activos.some((c) => c === "tarea" || c === "participacion"));
		const pendientes = derived(() => visibles().filter((c) => cambios[c.campo] !== void 0));
		const enGrupo = derived(() => new Set(grupo));
		const incluidas = derived(() => filas.filter((f) => f.incluir));
		const tardeFija = derived(() => alumnos.filter((a) => a.tarde && enGrupo().has(a.id)).length);
		const ausentes = derived(() => alumnos.filter((a) => a.ausente).length);
		const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
		const lista = derived(() => {
			const nombres = /* @__PURE__ */ new Map();
			for (const a of alumnos) nombres.set(a.nombre, (nombres.get(a.nombre) ?? 0) + 1);
			return alumnos.map((a, i) => ({
				...a,
				nombre: (nombres.get(a.nombre) ?? 0) > 1 ? a.nombre + " · ID " + a.id : a.nombre,
				fila: filas[i]
			}));
		});
		const filtrados = derived(() => lista().filter((a) => normalizar(a.nombre).includes(normalizar(filtro))));
		const seleccionables = derived(() => filtrados().filter((a) => a.fila.incluir));
		const todos = derived(() => seleccionables().length > 0 && seleccionables().every((a) => enGrupo().has(a.id)));
		const seleccion = derived(() => lista().filter((a) => enGrupo().has(a.id)));
		const puedeRevisar = derived(() => !ocupado && !grupo.length && !pendientes().length && !!activos.length && !!incluidas().length);
		const puedeAplicar = derived(() => !ocupado && !!grupo.length && pendientes().some((c) => c.campo !== "tarde" || tardeFija() < grupo.length));
		function excepcion(f, campo) {
			if (campo === "tarea") return f.tarea === false;
			if (campo === "tarde") return f.tarde === true;
			if (campo === "celular") return !!f.celular;
			return f[campo] !== 5;
		}
		function mostrar(f, c) {
			if (c === "tarea") return f.tarea ? "Completa" : "No trajo";
			if (c === "tarde") return f.tarde ? "Tarde" : "En horario";
			if (c === "celular") return f.celular + (f.celular === 1 ? " aviso" : " avisos");
			return f[c] + "/5";
		}
		const revisadas = derived(() => incluidas().filter((f) => visibles().some((c) => excepcion(f, c.campo))).length);
		function editor($$renderer) {
			$$renderer.push(`<div class="edicion svelte-tmbj9"><div class="bar svelte-tmbj9"><h3 class="svelte-tmbj9">${escape_html(grupo.length ? "Editar grupo (" + grupo.length + ")" : "Editar grupo")}</h3> `);
			if (grupo.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="link svelte-tmbj9">Limpiar selección</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (grupo.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="nombres svelte-tmbj9">${escape_html(seleccion().map((a) => a.nombre).join(" · "))}</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p>Marcá a quienes tuvieron un desempeño distinto o recibieron un aviso.</p>`);
			}
			$$renderer.push(`<!--]--> <p class="ayuda svelte-tmbj9">Tocá uno o más valores. El resto se conserva. Volvé a tocar un valor para quitarlo.</p> <!--[-->`);
			const each_array = ensure_array_like(visibles());
			for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
				let c = each_array[$$index_1];
				$$renderer.push(`<fieldset class="opciones svelte-tmbj9"${attr("disabled", !grupo.length || ocupado || c.campo === "tarde" && tardeFija() === grupo.length, true)}><legend class="svelte-tmbj9">${escape_html(c.nombre)}${escape_html(c.campo === "celular" ? " · advertencias" : "")}</legend> <div class="series svelte-tmbj9"><!--[-->`);
				const each_array_1 = ensure_array_like(c.opciones);
				for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
					let [valor, etiqueta] = each_array_1[$$index];
					$$renderer.push(`<button type="button"${attr("aria-pressed", cambios[c.campo] === valor)} class="svelte-tmbj9">${escape_html(etiqueta)}</button>`);
				}
				$$renderer.push(`<!--]--></div></fieldset>`);
			}
			$$renderer.push(`<!--]--> `);
			if (activos.includes("tarde") && tardeFija()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="aviso svelte-tmbj9">Preceptoría ya registró ${escape_html(tardeFija() === 1 ? "una tardanza" : tardeFija() + " tardanzas")} en este grupo. Se conservan esos registros.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (pendientes().length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="link svelte-tmbj9">Descartar cambios del grupo</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <button type="button" class="primario svelte-tmbj9"${attr("disabled", !puedeAplicar(), true)}>${escape_html(grupo.length ? "Aplicar a " + grupo.length + (grupo.length === 1 ? " estudiante" : " estudiantes") : "Aplicar al grupo")}</button> <button type="button" class="secundario svelte-tmbj9"${attr("disabled", ocupado || !grupo.length || !!pendientes().length, true)}>Dejar al grupo sin evaluar</button></div>`);
		}
		$$renderer.push(`<section class="planilla svelte-tmbj9" aria-label="Planilla de clase"><fieldset${attr("disabled", ocupado, true)} class="secciones svelte-tmbj9"><div class="tarjeta inicio svelte-tmbj9"><div class="bar svelte-tmbj9"><h2 class="svelte-tmbj9">Criterios de la clase</h2> <span class="ayuda svelte-tmbj9">${escape_html(activos.length)} de ${escape_html(criterios.length)} activos</span></div> <p>Activá lo que observaste. Estos valores se proponen para toda la clase, salvo las excepciones que marques.</p> <div class="criterios svelte-tmbj9"><!--[-->`);
		const each_array_2 = ensure_array_like(criterios);
		for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
			let c = each_array_2[$$index_2];
			const activo = activos.includes(c.campo);
			$$renderer.push(`<button type="button" role="switch"${attr("aria-checked", activo)}${attr("aria-label", c.nombre)} class="svelte-tmbj9"><span class="palanca svelte-tmbj9"></span> <strong class="svelte-tmbj9">${escape_html(c.nombre)}</strong> <span>${escape_html(activo ? c.base : "Sin evaluar")}</span></button>`);
		}
		$$renderer.push(`<!--]--></div> <p class="ayuda svelte-tmbj9"><strong>Solo tarea y participación cuentan para la nota.</strong> Trabajo áulico, conducta, celular y tardanzas sirven para seguimiento. Se toman las ausencias públicas de Preceptoría y, en el primer bloque, las tardanzas públicas. Si falta alguien más, marcalo sin evaluar.</p> `);
		if (existente) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="aviso svelte-tmbj9">Estás editando una clase guardada. Revisá los valores anteriores. Los estudiantes nuevos quedan sin evaluar hasta que los incluyas.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="trabajo svelte-tmbj9"><section class="tarjeta svelte-tmbj9"><div class="cabecera svelte-tmbj9"><div class="bar svelte-tmbj9"><h2 class="svelte-tmbj9">Estudiantes (${escape_html(lista().length)})</h2> <span class="ayuda svelte-tmbj9">${escape_html(grupo.length)} en el grupo</span></div> <input type="search" aria-label="Buscar estudiante" placeholder="Buscar estudiante"${attr("value", filtro)} class="svelte-tmbj9"/> <div class="bar svelte-tmbj9"><label class="marcar svelte-tmbj9"><input type="checkbox"${attr("checked", todos(), true)}${attr("disabled", !seleccionables().length, true)} class="svelte-tmbj9"/> ${escape_html("Marcar a todos")}</label> `);
		if (grupo.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button type="button" class="link compacto svelte-tmbj9">Limpiar selección</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div> <div class="nomina">`);
		const each_array_3 = ensure_array_like(filtrados());
		if (each_array_3.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_4 = 0, $$length = each_array_3.length; $$index_4 < $$length; $$index_4++) {
				let a = each_array_3[$$index_4];
				const f = a.fila;
				const diferencias = visibles().filter((c) => excepcion(f, c.campo));
				$$renderer.push(`<div${attr_class("fila svelte-tmbj9", void 0, { "elegida": enGrupo().has(a.id) })}><label class="marcar svelte-tmbj9"><input type="checkbox"${attr("aria-label", a.nombre)}${attr("checked", enGrupo().has(a.id), true)}${attr("disabled", !f.incluir, true)} class="svelte-tmbj9"/> <span><strong>${escape_html(a.nombre)}</strong> <span class="datos svelte-tmbj9">`);
				if (a.ausente) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`Ausente · Preceptoría`);
				} else if (!f.incluir || !activos.length) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`Sin evaluar`);
				} else if (diferencias.length) {
					$$renderer.push("<!--[2-->");
					$$renderer.push(`<!--[-->`);
					const each_array_4 = ensure_array_like(diferencias);
					for (let $$index_3 = 0, $$length = each_array_4.length; $$index_3 < $$length; $$index_3++) {
						let c = each_array_4[$$index_3];
						$$renderer.push(`<span class="detalle svelte-tmbj9">${escape_html(c.campo === "tarde" ? "" : c.nombre + " ")}${escape_html(mostrar(f, c.campo))}${escape_html(c.campo === "tarde" && a.tarde ? " · Preceptoría" : "")}</span>`);
					}
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`${escape_html(puntua() ? "Óptimo" : "Sin avisos")}`);
				}
				$$renderer.push(`<!--]--></span></span></label> `);
				if (!a.ausente) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="button" class="link svelte-tmbj9"${attr("aria-label", (f.incluir ? "Dejar sin evaluar a " : "Incluir a ") + a.nombre)}>${escape_html(f.incluir ? "Sin evaluar" : "Incluir")}</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push(`<p class="vacio svelte-tmbj9">${escape_html(lista().length ? "No hay coincidencias." : "El curso no tiene estudiantes activos.")}</p>`);
		}
		$$renderer.push(`<!--]--></div></section> <aside class="tarjeta ancho svelte-tmbj9">`);
		editor($$renderer);
		$$renderer.push(`<!----></aside></div> <div class="pie svelte-tmbj9"><div aria-live="polite" class="balance svelte-tmbj9"><strong>${escape_html(incluidas().length)} incluidos · ${escape_html(filas.length - incluidas().length)} sin evaluar</strong> `);
		if (!activos.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="svelte-tmbj9">Activá al menos un criterio.</p>`);
		} else if (grupo.length) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="svelte-tmbj9">${escape_html(pendientes().length ? "Hay cambios pendientes." : "Aplicá valores o limpiá la selección para revisar.")}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (grupo.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button type="button" class="primario compacto svelte-tmbj9">Editar grupo (${escape_html(grupo.length)})</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <button type="button" class="primario svelte-tmbj9"${attr("disabled", !puedeRevisar(), true)}>${escape_html(ocupado ? "Guardando…" : "Revisar clase")}</button></div></fieldset> <dialog aria-label="Editar grupo" class="grupo svelte-tmbj9"><button type="button" class="link volver svelte-tmbj9">← Volver a la lista</button> `);
		editor($$renderer);
		$$renderer.push(`<!----></dialog> <dialog aria-labelledby="titulo-revision" class="svelte-tmbj9"><div class="resumen svelte-tmbj9"><h2 id="titulo-revision" class="svelte-tmbj9">Revisar clase</h2> <p>${escape_html(curso)} · ${escape_html(fecha.split("-").reverse().join("/"))}</p> <p>${escape_html(incluidas().length - revisadas())} con los valores propuestos · ${escape_html(revisadas())} con cambios o avisos · ${escape_html(filas.length - incluidas().length)} sin evaluar (${escape_html(ausentes())} por ausencia).</p> <div class="tabla svelte-tmbj9"><table class="svelte-tmbj9"><thead class="svelte-tmbj9"><tr><th scope="col" class="svelte-tmbj9">Estudiante</th><!--[-->`);
		const each_array_5 = ensure_array_like(visibles());
		for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
			let c = each_array_5[$$index_5];
			$$renderer.push(`<th scope="col" class="svelte-tmbj9">${escape_html(c.nombre)}</th>`);
		}
		$$renderer.push(`<!--]--></tr></thead><tbody class="svelte-tmbj9"><!--[-->`);
		const each_array_6 = ensure_array_like(lista());
		for (let $$index_7 = 0, $$length = each_array_6.length; $$index_7 < $$length; $$index_7++) {
			let a = each_array_6[$$index_7];
			$$renderer.push(`<tr><th scope="row" class="svelte-tmbj9">${escape_html(a.nombre)}</th>`);
			if (a.fila.incluir) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<!--[-->`);
				const each_array_7 = ensure_array_like(visibles());
				for (let $$index_6 = 0, $$length = each_array_7.length; $$index_6 < $$length; $$index_6++) {
					let c = each_array_7[$$index_6];
					$$renderer.push(`<td${attr_class("svelte-tmbj9", void 0, { "distinto": excepcion(a.fila, c.campo) })}>${escape_html(mostrar(a.fila, c.campo))}</td>`);
				}
				$$renderer.push(`<!--]-->`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<td${attr("colspan", visibles().length || 1)} class="svelte-tmbj9">${escape_html(a.ausente ? "Ausente" : "Sin evaluar")}</td>`);
			}
			$$renderer.push(`<!--]--></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> <label class="marcar confirmar svelte-tmbj9"><input type="checkbox"${attr("checked", confirmado, true)} class="svelte-tmbj9"/> <span>Confirmo las excepciones y ${escape_html(puntua() ? "el desempeño óptimo de los demás en los criterios evaluados" : "los avisos del grupo")}. Revisé quiénes quedan sin evaluar.</span></label> <div class="acciones svelte-tmbj9"><button type="button" class="secundario svelte-tmbj9">Volver a editar</button> <button type="button" class="primario svelte-tmbj9"${attr("disabled", true, true)}>${escape_html(existente ? "Actualizar clase" : "Guardar clase")}</button></div></div></dialog></section>`);
	});
}
//#endregion
//#region src/routes/cursos/[id]/clase/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const curso = derived(() => "/cursos/" + data.curso.id);
		const ruta = derived(() => curso() + "/clase");
		const dia = (fecha) => fecha.split("-").reverse().join("/");
		let fecha = derived(() => data.fecha);
		let bloque = derived(() => data.bloque);
		const cambio = derived(() => fecha() !== data.fecha || bloque() !== data.bloque);
		let ocupado = false;
		let fallo = derived(() => form?.mensaje ?? "");
		beforeNavigate(({ cancel }) => {});
		head("jacxiv", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Planilla de clase · ${escape_html(data.curso.nombre)} — Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="pagina svelte-jacxiv"><div class="enlaces svelte-jacxiv"><a${attr("href", curso())} class="svelte-jacxiv">← Volver al curso</a> <a${attr("href", `/agrupamientos/scrum?curso=${stringify(data.curso.id)}`)} class="svelte-jacxiv">Scrum en el aula</a> <a${attr("href", curso() + "/evaluaciones?anio=" + data.fecha.slice(0, 4))} class="svelte-jacxiv">Orales y evaluaciones</a> <a${attr("href", curso() + "/promedio?anio=" + data.fecha.slice(0, 4))} class="svelte-jacxiv">Notas y promedio →</a></div> <div><p class="materia svelte-jacxiv">${escape_html(data.curso.nombre)}</p> <h1 class="svelte-jacxiv">Planilla de clase</h1></div> <div class="selector svelte-jacxiv"><form method="GET"${attr("action", ruta())}><fieldset${attr("disabled", false, true)} class="svelte-jacxiv"><label class="svelte-jacxiv">Fecha <input type="date" name="fecha"${attr("max", data.hoy)} required=""${attr("value", fecha())} class="svelte-jacxiv"/></label> <label class="svelte-jacxiv">Bloque `);
		$$renderer.select({
			name: "bloque",
			value: bloque(),
			class: ""
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like([
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let numero = each_array[$$index];
				$$renderer.option({ value: numero }, ($$renderer) => {
					$$renderer.push(`${escape_html(numero)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		}, "svelte-jacxiv");
		$$renderer.push(`</label> <button type="submit" class="abrir svelte-jacxiv"${attr("disabled", !cambio(), true)}>Abrir clase</button></fieldset></form> `);
		if (data.recientes.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<nav aria-label="Clases recientes" class="svelte-jacxiv"><span>Recientes</span> <!--[-->`);
			const each_array_1 = ensure_array_like(data.recientes);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let clase = each_array_1[$$index_1];
				if (data.fecha === clase.fecha && data.bloque === clase.bloque) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span aria-current="page" class="svelte-jacxiv">${escape_html(dia(clase.fecha))} · B${escape_html(clase.bloque)}</span>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<a${attr("href", ruta() + "?fecha=" + clase.fecha + "&bloque=" + clase.bloque)} class="svelte-jacxiv">${escape_html(dia(clase.fecha))} · B${escape_html(clase.bloque)}</a>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></nav>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (fallo()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="mensaje error svelte-jacxiv" role="alert" tabindex="-1">${escape_html(fallo())}</div>`);
		} else if (data.guardado && !cambio()) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="mensaje exito svelte-jacxiv" role="status">Clase guardada · ${escape_html(dia(data.fecha))} · Bloque ${escape_html(data.bloque)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (cambio()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="mensaje pendiente svelte-jacxiv" role="status"><span>Seguís viendo el ${escape_html(dia(data.fecha))}, bloque ${escape_html(data.bloque)}. Si abrís otra clase, perderás los cambios sin guardar.</span> <button type="button" class="svelte-jacxiv">Seguir editando esta clase</button></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <form method="POST"${attr("action", ruta())} hidden=""><input type="hidden" name="fecha"${attr("value", data.fecha)} class="svelte-jacxiv"/> <input type="hidden" name="bloque"${attr("value", data.bloque)} class="svelte-jacxiv"/> <input type="hidden" name="revision"${attr("value", data.revision)} class="svelte-jacxiv"/> <input type="hidden" name="plan" class="svelte-jacxiv"/> <input type="hidden" name="confirmar" value="si" class="svelte-jacxiv"/></form> <div${attr("inert", cambio() || false, true)}${attr("aria-busy", ocupado)} class="svelte-jacxiv"><!---->`);
		PlanillaClase($$renderer, {
			alumnos: data.alumnos,
			curso: data.curso.nombre + " · Bloque " + data.bloque,
			fecha: data.fecha,
			inicial: data.inicial,
			existente: data.existente,
			ocupado
		});
		$$renderer.push(`<!----></div></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Ch7qxekG.js.map
