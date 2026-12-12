import { R as head, V as escape_html, W as ensure_array_like, S as attr, T as attr_class, K as derived } from './dev-A6DtAQtt.js';
import './client-MM_a4Frd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';

//#region src/routes/gabinete/aula-ciencias/+page.svelte
function criterio($$renderer, nombre, puntos) {
	$$renderer.push(`<div class="criterio svelte-1euiwa4"><span>${escape_html(nombre)}</span> `);
	if (puntos !== null) {
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<b class="svelte-1euiwa4">${escape_html(puntos)}/2</b>`);
	} else {
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<span aria-label="Sin puntaje">—</span>`);
	}
	$$renderer.push(`<!--]--></div>`);
}
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let filtro = 0;
		let actualizando = false;
		const elegido = derived(() => data.estudiantes.find((e) => e.id === filtro));
		const visibles = derived(() => elegido() ? [elegido()] : data.estudiantes);
		const fecha = new Intl.DateTimeFormat("es-AR", {
			dateStyle: "short",
			timeStyle: "short",
			hour12: false,
			timeZone: "America/Argentina/Cordoba"
		});
		const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
		const ofrecido = {
			si: "Ofrecido",
			no: "Sin ofrecer",
			pendiente: "Oferta pendiente de confirmar"
		};
		const decision = {
			pendiente: "Decisión pendiente",
			mantener: "Mantener",
			ajustar: "Ajustar",
			cerrar: "Cerrar"
		};
		function iniciales(nombre) {
			return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join("").toUpperCase();
		}
		function dia(revision) {
			return (typeof revision === "string" ? revision : revision.toISOString()).slice(0, 10).split("-").reverse().join("/");
		}
		function tendencia($$renderer, r, comunes) {
			if (r.actual && r.anterior) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span${attr_class("cambio svelte-1euiwa4", void 0, {
					"sube": r.cambio === "Subió",
					"baja": r.cambio === "Bajó"
				})}>${escape_html(numero.format(r.anterior.valor))} → ${escape_html(numero.format(r.actual.valor))} <small class="svelte-1euiwa4">${escape_html(r.cambio)}</small> `);
				if (!comunes) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<small class="svelte-1euiwa4">Intentos ${escape_html(r.anterior.intento)} y ${escape_html(r.actual.intento)}</small>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></span>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<span class="inicio svelte-1euiwa4">${escape_html(r.cambio)}</span>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		head("1euiwa4", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Seguimiento de Ciencias · Gabinete</title>`);
			});
		});
		$$renderer.push(`<div class="seguimiento svelte-1euiwa4"><header class="barra svelte-1euiwa4"><div><h2 class="svelte-1euiwa4">Seguimiento por objetivo</h2> <p class="svelte-1euiwa4">${escape_html(data.titulo)} · Práctica formativa con datos simulados</p></div> <div class="controles svelte-1euiwa4">`);
		if (data.estudiantes.length > 1) {
			$$renderer.push("<!--[0-->");
			$$renderer.select({
				"aria-label": "Filtrar por estudiante",
				value: filtro,
				class: ""
			}, ($$renderer) => {
				$$renderer.option({ value: 0 }, ($$renderer) => {
					$$renderer.push(`Todo el curso (${escape_html(data.estudiantes.length)})`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like(data.estudiantes);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let e = each_array[$$index];
					$$renderer.option({ value: e.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(e.nombre)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			}, "svelte-1euiwa4");
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <form method="GET"><button type="submit" aria-label="Actualizar resultados"${attr("disabled", actualizando, true)} class="svelte-1euiwa4"><svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-1euiwa4"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"></path></svg> ${escape_html("Actualizar")}</button></form></div></header> `);
		if (!data.estudiantes.length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="card svelte-1euiwa4">El padrón del curso no tiene estudiantes activos.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			if (data.errorOrales || data.errorFichas) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p role="status" class="aviso svelte-1euiwa4">${escape_html(data.errorOrales ? "Falta consultar las rúbricas del oral." : "")}
        ${escape_html(data.errorFichas ? "Falta consultar las fichas de apoyo." : "")}
        Actualizá para volver a intentar.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div${attr_class("grilla svelte-1euiwa4", void 0, { "individual": !!elegido() })}${attr("aria-busy", actualizando)}><!--[-->`);
			const each_array_1 = ensure_array_like(visibles());
			for (let $$index_4 = 0, $$length = each_array_1.length; $$index_4 < $$length; $$index_4++) {
				let e = each_array_1[$$index_4];
				const ultimo = e.intentos[0];
				const puntos = e.oral.puntos;
				const comunes = !!e.logros?.anterior;
				$$renderer.push(`<article${attr("aria-labelledby", "alumno-" + e.id)} class="svelte-1euiwa4"><header class="persona svelte-1euiwa4"><span class="avatar svelte-1euiwa4" aria-hidden="true">${escape_html(iniciales(e.nombre))}</span> <div><h3${attr("id", "alumno-" + e.id)} class="svelte-1euiwa4">${escape_html(e.nombre)}</h3> <p class="svelte-1euiwa4">`);
				if (e.errorLectura) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`Moodle pendiente de lectura`);
				} else if (ultimo) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`Intento ${escape_html(ultimo.numero)} · ${escape_html(ultimo.estado)} `);
					if (ultimo.fecha) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`· ${escape_html(fecha.format(ultimo.fecha * 1e3))}`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`Sin intento en Moodle`);
				}
				$$renderer.push(`<!--]--></p></div> <div class="nota svelte-1euiwa4"><span class="svelte-1euiwa4">Oral</span> `);
				if (puntos) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<b class="svelte-1euiwa4">${escape_html(numero.format(puntos.nota))}<span class="svelte-1euiwa4">/10</span></b>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<small class="svelte-1euiwa4">${escape_html(data.errorOrales ? "Sin lectura" : e.oral.estado)}</small>`);
				}
				$$renderer.push(`<!--]--></div></header> `);
				if (e.errorLectura) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p role="status" class="aviso svelte-1euiwa4">Actualizá para volver a consultar los intentos. Se conserva la evidencia del oral.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="contexto linea svelte-1euiwa4"><span>Unidades en el oral <b class="svelte-1euiwa4">${escape_html(puntos ? puntos.unidades + "/2" : "—")}</b></span> `);
				if (e.logros) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span>Objetivos logrados en Moodle <b class="svelte-1euiwa4">`);
					if (e.logros.anterior) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`${escape_html(e.logros.anterior.cantidad)}/${escape_html(e.resultados.length)} →`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->${escape_html(e.logros.actual.cantidad)}/${escape_html(e.resultados.length)}</b></span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <table class="svelte-1euiwa4"><caption class="sr-only">Oral de Ciencias y último resultado disponible por objetivo de ${escape_html(e.nombre)}</caption><thead class="svelte-1euiwa4"><tr><th scope="col" class="svelte-1euiwa4">Objetivo</th><th scope="col" class="svelte-1euiwa4">Oral</th><th scope="col" class="svelte-1euiwa4">Moodle<span class="movil svelte-1euiwa4">y evolución</span></th><th scope="col" class="amplio svelte-1euiwa4">Evolución</th></tr></thead><tbody class="svelte-1euiwa4"><!--[-->`);
				const each_array_2 = ensure_array_like(e.resultados);
				for (let i = 0, $$length = each_array_2.length; i < $$length; i++) {
					let r = each_array_2[i];
					$$renderer.push(`<tr class="svelte-1euiwa4"><th scope="row" class="svelte-1euiwa4">${escape_html(r.nombre)}</th>`);
					if (r.criterio === "caudales") {
						$$renderer.push("<!--[0-->");
						if (e.resultados[i - 1]?.criterio !== r.criterio) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<td class="rubrica compartida svelte-1euiwa4" rowspan="2">`);
							criterio($$renderer, "Cálculo y comparación", r.nivel);
							$$renderer.push(`<!----> <small class="svelte-1euiwa4">Criterio compartido</small></td>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					} else {
						$$renderer.push("<!--[-1-->");
						$$renderer.push(`<td class="rubrica svelte-1euiwa4">`);
						criterio($$renderer, "Justificación", r.nivel);
						$$renderer.push(`<!----></td>`);
					}
					$$renderer.push(`<!--]--><td class="svelte-1euiwa4">`);
					if (r.actual) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span${attr_class("marca svelte-1euiwa4", void 0, { "logrado": r.actual.valor === 1 })}><svg viewBox="0 0 16 16" aria-hidden="true" class="svelte-1euiwa4">`);
						if (r.actual.valor === 1) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<path d="m2 8 4 4 8-8"></path>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<path d="M3 8h10"></path>`);
						}
						$$renderer.push(`<!--]--></svg> ${escape_html(numero.format(r.actual.valor))}/1</span> <span class="sr-only">${escape_html(r.actual.valor === 1 ? "Logrado" : r.actual.valor === 0 ? "Sin puntaje" : "Parcial")}</span> `);
						if (r.actual.intento !== ultimo?.numero) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<small class="svelte-1euiwa4">Intento ${escape_html(r.actual.intento)}</small>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					} else {
						$$renderer.push("<!--[-1-->");
						$$renderer.push(`<small class="svelte-1euiwa4">${escape_html(e.errorLectura ? "Sin lectura" : !ultimo ? "Sin intento" : ultimo.puntajes ? "Pendiente" : "Sin puntaje disponible")}</small>`);
					}
					$$renderer.push(`<!--]--> <div class="movil svelte-1euiwa4">`);
					tendencia($$renderer, r, comunes);
					$$renderer.push(`<!----></div></td><td class="amplio svelte-1euiwa4">`);
					tendencia($$renderer, r, comunes);
					$$renderer.push(`<!----></td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table> `);
				if (e.logros?.anterior) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="referencia svelte-1euiwa4">Evolución por objetivo · Intentos ${escape_html(e.logros.anterior.intento)} y ${escape_html(e.logros.actual.intento)} de Moodle</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="apoyos svelte-1euiwa4"><div class="linea svelte-1euiwa4"><h4 class="svelte-1euiwa4">Apoyo en el oral</h4> <strong class="svelte-1euiwa4">${escape_html(data.errorOrales ? "Sin lectura" : e.oral.apoyo ?? "Sin registrar")}</strong></div> `);
				if (e.ficha) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="svelte-1euiwa4"><b>Acuerdo</b> · ${escape_html(e.ficha.ajuste)}</p> <p class="svelte-1euiwa4">${escape_html(ofrecido[e.ficha.ofrecido])} · ${escape_html(decision[e.ficha.decision])} · Revisión ${escape_html(dia(e.ficha.revision))}</p>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<p class="svelte-1euiwa4">${escape_html(data.errorFichas ? "Ficha pendiente de lectura." : "Sin acuerdo guardado en la ficha.")}</p>`);
				}
				$$renderer.push(`<!--]--></div> `);
				if (e.propuesta || e.preguntaApoyo) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="accion svelte-1euiwa4"><h4 class="svelte-1euiwa4">Próxima observación</h4> `);
					if (e.propuesta) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="svelte-1euiwa4">${escape_html(e.propuesta)}</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (e.preguntaApoyo) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="svelte-1euiwa4">${escape_html(e.preguntaApoyo)}</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="pie svelte-1euiwa4">`);
				if (e.intentos.length) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<details class="svelte-1euiwa4"><summary class="svelte-1euiwa4">Historial de Moodle (${escape_html(e.intentos.length)})<span class="sr-only">de ${escape_html(e.nombre)}</span></summary> <!--[-->`);
					const each_array_3 = ensure_array_like(e.intentos);
					for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
						let intento = each_array_3[$$index_3];
						$$renderer.push(`<section class="svelte-1euiwa4"><h4 class="svelte-1euiwa4">Intento ${escape_html(intento.numero)} · ${escape_html(intento.estado)}</h4> `);
						if (intento.fecha) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<p class="svelte-1euiwa4">Fin · ${escape_html(fecha.format(intento.fecha * 1e3))} `);
							if (intento.duracionSegundos) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`· ${escape_html(Math.floor(intento.duracionSegundos / 60))} min ${escape_html(intento.duracionSegundos % 60)} s con pausas`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--></p>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> `);
						if (intento.puntajes) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<dl class="svelte-1euiwa4"><!--[-->`);
							const each_array_4 = ensure_array_like(e.resultados);
							for (let i = 0, $$length = each_array_4.length; i < $$length; i++) {
								let r = each_array_4[i];
								const valor = intento.puntajes[i];
								$$renderer.push(`<div class="linea svelte-1euiwa4"><dt>${escape_html(r.nombre)}</dt> <dd class="svelte-1euiwa4">${escape_html(valor == null ? "Pendiente de corrección" : numero.format(valor) + "/1")}</dd></div>`);
							}
							$$renderer.push(`<!--]--></dl>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></section>`);
					}
					$$renderer.push(`<!--]--></details>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <a${attr("href", "/gabinete/por-materia?alumno=" + e.id)}${attr("aria-label", "Ver trayectoria de " + e.nombre)} class="svelte-1euiwa4">Trayectoria</a> <a${attr("href", "/laboratorio/apoyos/fichas?alumnoId=" + e.id)}${attr("aria-label", "Abrir ficha de apoyos de " + e.nombre)} class="svelte-1euiwa4">Ficha de apoyos <svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-1euiwa4"><path d="M5 12h14m-6-6 6 6-6 6"></path></svg></a></div></article>`);
			}
			$$renderer.push(`<!--]--></div> <aside class="svelte-1euiwa4"><div><h3 class="svelte-1euiwa4">Cómo leer la evolución</h3> <p class="svelte-1euiwa4">«Inicial» indica un solo resultado. Se comparan los dos últimos puntajes disponibles de cada objetivo en Moodle. `);
			if (data.limiteIntentos === 1 && visibles().some((e) => !e.errorLectura && e.intentos.length < 2)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`El cuestionario admite un intento por defecto. Para comparar hacen falta dos.`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p></div> <div><h3 class="svelte-1euiwa4">Cómo revisar el apoyo</h3> <p class="svelte-1euiwa4">El apoyo queda fuera de la nota. Moodle no informa aquí si se usó. Un cambio de puntaje por sí solo no demuestra su efecto. Contrastá tareas comparables y la experiencia del estudiante en la ficha.</p></div></aside> <details class="guia svelte-1euiwa4"><summary class="svelte-1euiwa4">Cómo se vinculan la rúbrica y el cuestionario</summary> <p class="svelte-1euiwa4">En el oral, un solo criterio reúne cálculo y comparación. Un punto indica un logro parcial sin distinguir cuál de los dos se resolvió. Las unidades se evalúan aparte. Justificar con datos en el oral aporta otra evidencia sobre la comparación justa que se pide reconocer en Moodle.</p> <p class="svelte-1euiwa4">La nota del oral se calcula con los tres criterios sobre dos puntos cada uno. El cuestionario mantiene sus puntajes formativos sobre uno. Editar la rúbrica o la ficha conserva una sola evaluación. El tiempo entre apertura y entrega puede incluir pausas.</p></details>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DRkI_JBP.js.map
