import { R as head, S as attr, U as stringify, V as escape_html, W as ensure_array_like, K as derived } from './dev-A6DtAQtt.js';
import { a as afterNavigate } from './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/agrupamientos/[id]/seguimiento/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let enlace = null;
		let ocupado = false;
		let aviso = "";
		let problema = "";
		let filtro = "";
		let elegido = 0;
		let listo = false;
		const respuestas = [
			{
				id: "funciono",
				texto: "Funcionó"
			},
			{
				id: "regular",
				texto: "En parte"
			},
			{
				id: "no_funciono",
				texto: "No funcionó"
			}
		];
		const etiqueta = (v) => respuestas.find((o) => o.id === v)?.texto ?? "Sin respuesta";
		const fecha = (s) => s.split("-").reverse().join("/");
		const nombreGrupo = (tipo) => tipo === "bancos" ? "Banco" : "Grupo";
		const totales = derived(() => data.filas.filter((f) => f.respondio).length);
		const mostrar = derived(() => data.filas.filter((a) => a.nombre.toLowerCase().includes(filtro.trim().toLowerCase())));
		const estudiante = derived(() => data.privado?.padron.find((a) => a.id === elegido) ?? data.privado?.padron[0]);
		const detalle = derived(() => estudiante() ? data.privado?.detalle[estudiante().id] : null);
		const usado = derived(() => enlace ? data.filas.find((f) => f.id === enlace?.alumno && f.vigente) : null);
		afterNavigate(() => {
			listo = true;
			elegido = 0;
			filtro = "";
			aviso = problema = "";
			enlace = null;
		});
		head("4odnos", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Seguimiento · ${escape_html(data.titulo)} — Legajo</title>`);
			});
			$$renderer.push(`<meta name="robots" content="noindex,nofollow,noarchive"/>`);
		});
		$$renderer.push(`<div class="seguimiento svelte-4odnos"><header><a${attr("href", `/agrupamientos/${stringify(data.id)}`)} class="svelte-4odnos">← Volver a la agrupación</a> <h1 class="svelte-4odnos">Seguimiento de ${escape_html(data.tipo === "bancos" ? "bancos" : "grupos")}</h1> <p>${escape_html(data.cursoNombre)} · ${escape_html(data.titulo)}</p> <p class="secundario svelte-4odnos">${escape_html(fecha(data.fecha))}${escape_html(data.hasta ? " al " + fecha(data.hasta) : "")}</p></header> `);
		if (data.privado) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="panel reservado svelte-4odnos"><div class="fila svelte-4odnos"><h2 class="svelte-4odnos">Seguimiento individual</h2> <span class="marca svelte-4odnos">Gabinete y administración</span></div> `);
			if (estudiante() && detalle()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<label class="svelte-4odnos">Estudiante `);
				$$renderer.select({
					value: estudiante().id,
					onchange: (e) => elegido = Number(e.currentTarget.value),
					class: ""
				}, ($$renderer) => {
					$$renderer.push(`<!--[-->`);
					const each_array = ensure_array_like(data.privado.padron);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let a = each_array[$$index];
						$$renderer.option({ value: a.id }, ($$renderer) => {
							$$renderer.push(`${escape_html(a.nombre)}`);
						});
					}
					$$renderer.push(`<!--]-->`);
				}, "svelte-4odnos");
				$$renderer.push(`</label> `);
				if (data.privado.criterio === "afinidad") {
					$$renderer.push("<!--[0-->");
					const nominacion = data.privado.modoVoto === "nominacion";
					$$renderer.push(`<p class="secundario svelte-4odnos">${escape_html(nominacion ? "El número indica el orden de elección." : "Puntajes de 1 a 5. Cada estudiante recibió una muestra de compañeros.")} La falta de un dato no indica rechazo.</p> <div class="columnas svelte-4odnos"><!--[-->`);
					const each_array_1 = ensure_array_like([{
						titulo: "Emitidas",
						filas: detalle().emitidas
					}, {
						titulo: "Recibidas",
						filas: detalle().recibidas
					}]);
					for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
						let bloque = each_array_1[$$index_2];
						$$renderer.push(`<div><h3 class="svelte-4odnos">${escape_html(bloque.titulo)}</h3> <ul>`);
						const each_array_2 = ensure_array_like(bloque.filas);
						if (each_array_2.length !== 0) {
							$$renderer.push("<!--[-->");
							for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
								let v = each_array_2[$$index_1];
								$$renderer.push(`<li class="fila svelte-4odnos"><span>${escape_html(v.nombre)}</span><b>${escape_html(nominacion ? "N.º " + v.orden : v.puntaje + "/5")}</b></li>`);
							}
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push(`<li class="secundario svelte-4odnos">Sin datos</li>`);
						}
						$$renderer.push(`<!--]--></ul></div>`);
					}
					$$renderer.push(`<!--]--></div> <div class="separacion svelte-4odnos"><h3 class="svelte-4odnos">Pedidos de no compartir</h3> <p>De ${escape_html(estudiante().nombre)} · ${escape_html(detalle().pideSepararse ?? "Sin pedidos")}</p> <p>Recibidos · ${escape_html(detalle().pidieronSepararse.join(", ") || "Sin pedidos")}</p></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div><h3 class="svelte-4odnos">Respuesta de cierre</h3> <p>${escape_html(etiqueta(detalle().respuesta))}</p> `);
				if (detalle().comentario) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="texto svelte-4odnos">${escape_html(detalle().comentario)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <details><summary class="svelte-4odnos">Historial de agrupaciones del curso (${escape_html(detalle().historial.length)})</summary> <ul>`);
				const each_array_3 = ensure_array_like(detalle().historial);
				if (each_array_3.length !== 0) {
					$$renderer.push("<!--[-->");
					for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
						let h = each_array_3[$$index_3];
						$$renderer.push(`<li class="svelte-4odnos"><b>${escape_html(fecha(h.fecha))} · ${escape_html(h.titulo)}</b> <p>${escape_html(nombreGrupo(h.tipo))} con ${escape_html(h.companeros.join(", ") || "ningún otro integrante de la matrícula actual")}</p></li>`);
					}
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push(`<li class="svelte-4odnos">Sin agrupaciones anteriores confirmadas.</li>`);
				}
				$$renderer.push(`<!--]--></ul></details>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p>No hay estudiantes activos de esta agrupación.</p>`);
			}
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (aviso) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="exito svelte-4odnos">${escape_html(aviso)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (problema) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="alert" class="problema svelte-4odnos">${escape_html(problema)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="panel svelte-4odnos"><div class="fila svelte-4odnos"><h2 class="svelte-4odnos">Encuesta de cierre</h2> `);
		if (data.grupoId) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="marca svelte-4odnos">${escape_html(totales())} de ${escape_html(data.filas.length)} respuestas</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (!data.grupoId) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p>Primero hay que confirmar la distribución de estudiantes.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			if (data.fin) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="secundario svelte-4odnos">Generá un enlace por estudiante. Enviáselo por privado. Vence a los siete días o al responder. Si generás otro, el anterior deja de funcionar.</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<p class="secundario svelte-4odnos">Podrás crear enlaces y registrar la valoración del equipo cuando termine el período.</p>`);
			}
			$$renderer.push(`<!--]--> `);
			if (data.filas.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<label class="svelte-4odnos">Buscar estudiante <input type="search"${attr("value", filtro)} placeholder="Nombre o apellido" class="svelte-4odnos"/></label>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			const each_array_4 = ensure_array_like(mostrar());
			if (each_array_4.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let a = each_array_4[$$index_4];
					$$renderer.push(`<div class="alumno svelte-4odnos"><div class="fila svelte-4odnos"><div><b>${escape_html(a.nombre)}</b> <p class="secundario svelte-4odnos">${escape_html(nombreGrupo(data.tipo))} ${escape_html(a.grupo)} `);
					if (data.fin) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`· ${escape_html(a.respondio ? "Respondió" : a.vigente ? "Enlace vigente" : "Sin enlace")}`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></p></div> `);
					if (data.fin && !a.respondio) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div class="acciones svelte-4odnos">`);
						if (a.vigente) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<form method="POST" action="?/revocar" class="svelte-4odnos"><input type="hidden" name="alumno"${attr("value", a.id)} class="svelte-4odnos"/> <input type="hidden" name="grupoId"${attr("value", data.grupoId)} class="svelte-4odnos"/> <button class="alterno svelte-4odnos"${attr("disabled", !listo, true)}${attr("aria-label", `Desactivar enlace de ${stringify(a.nombre)}`)}>Desactivar</button></form>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (enlace?.alumno !== a.id) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<form method="POST" action="?/generar" class="svelte-4odnos"><input type="hidden" name="alumno"${attr("value", a.id)} class="svelte-4odnos"/> <input type="hidden" name="grupoId"${attr("value", data.grupoId)} class="svelte-4odnos"/> `);
							if (a.vigente) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<input type="hidden" name="renovar" value="si" class="svelte-4odnos"/>`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> <button${attr("disabled", !listo, true)}${attr("aria-label", `${stringify(a.vigente ? "Reemplazar" : "Generar")} enlace de ${stringify(a.nombre)}`)} class="svelte-4odnos">${escape_html(a.vigente ? "Reemplazar enlace" : "Generar enlace")}</button></form>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					if (enlace && usado()?.id === a.id) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<section class="enlace svelte-4odnos"><h3 class="svelte-4odnos">Enlace personal de ${escape_html(a.nombre)}</h3> <p>Elegí solo su chat. El mensaje no contiene nombres, puntajes ni datos del grupo. Cualquiera que tenga el enlace puede responder una vez.</p> <input aria-label="Enlace individual" readonly=""${attr("value", enlace.url)} class="svelte-4odnos"/> <div class="acciones svelte-4odnos"><button class="wa svelte-4odnos">Abrir WhatsApp</button> <button class="alterno svelte-4odnos">${escape_html("Copiar mensaje")}</button> <button class="alterno svelte-4odnos">Ocultar</button></div> <p>Este enlace solo se muestra ahora. Una vez oculto tendrás que generar otro si lo necesitás.</p></section>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p>${escape_html(filtro ? "Sin coincidencias." : "No hay estudiantes activos de esta agrupación.")}</p>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></section> `);
		if (data.fin && data.grupoId && data.filas.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="panel svelte-4odnos"><h2 class="svelte-4odnos">Valoración del equipo</h2> `);
			if (data.evaluado && !data.privado) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p>El equipo ya registró una valoración. Su contenido está reservado al gabinete y administración.</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<form method="POST" action="?/evaluar" class="valoracion svelte-4odnos"><input type="hidden" name="grupoId"${attr("value", data.grupoId)} class="svelte-4odnos"/> <label class="svelte-4odnos">¿Cómo funcionó la distribución para el curso? <select name="evaluacion" required="" class="svelte-4odnos">`);
				$$renderer.option({
					value: "",
					disabled: true,
					selected: !data.privado?.adulto?.evaluacion
				}, ($$renderer) => {
					$$renderer.push(`Elegí una opción`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array_5 = ensure_array_like(respuestas);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let o = each_array_5[$$index_5];
					$$renderer.option({
						value: o.id,
						selected: data.privado?.adulto?.evaluacion === o.id
					}, ($$renderer) => {
						$$renderer.push(`${escape_html(o.texto)}`);
					});
				}
				$$renderer.push(`<!--]--></select></label> <label class="svelte-4odnos">Comentario para gabinete y administración (opcional) <textarea name="nota" rows="3" maxlength="1000" class="svelte-4odnos">`);
				const $$body = escape_html(data.privado?.adulto?.nota ?? "");
				if ($$body) $$renderer.push(`${$$body}`);
				$$renderer.push(`</textarea></label> <button${attr("disabled", ocupado, true)} class="svelte-4odnos">${escape_html(data.evaluado ? "Actualizar valoración" : "Guardar valoración")}</button></form>`);
			}
			$$renderer.push(`<!--]--></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DNxKx63o.js.map
