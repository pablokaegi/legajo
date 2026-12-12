import { R as head, S as attr, U as stringify, V as escape_html, W as ensure_array_like, T as attr_class, K as derived, Y as run } from './dev-A6DtAQtt.js';
import { o as onDestroy } from './client-MM_a4Frd.js';
import { I as IconoLegajo } from './IconoLegajo-Xro07Roh.js';
import { P as PestanasGrupos } from './PestanasGrupos-DRV-W28h.js';
import { s as sugerirRoles } from './21-4uEQJHFd.js';
import './internal-woM-Ldlp.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';
import './db-EpmJEgiT.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './cursos-BLTRB02r.js';
import './rest-qugARKMk.js';
import 'drizzle-orm';
import './fecha2-C5R1YQ7I.js';
import './seguimiento-v40Kli2y.js';
import 'zod';
import 'node:crypto';
import './acceso2-GWAQxhP2.js';
import './authz-DlvN1z8g.js';
import './agrupamientos-6n6G5gNY.js';
import '@sveltejs/kit';

//#region src/lib/components/PlanScrum.svelte
function PlanScrum($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { equipo, alumnos, hoy, periodo, campos, conjunto, cantidad} = $$props;
		const ultimo = derived(() => equipo.sprints.at(-1));
		const inicio = derived(() => !ultimo() || !!ultimo().cierre);
		const sugeridos = derived(() => sugerirRoles(alumnos, ultimo()));
		const fechaFin = (h, fin) => {
			const d = /* @__PURE__ */ new Date(h + "T12:00:00Z");
			d.setUTCDate(d.getUTCDate() + 6);
			const semana = d.toISOString().slice(0, 10);
			return semana > fin ? fin : semana;
		};
		let lider = run(() => inicio() ? sugeridos().lider : alumnos.find((a) => a.id === ultimo()?.lider)?.id ?? sugeridos().lider);
		let referente = run(() => inicio() ? sugeridos().referente : alumnos.find((a) => a.id === ultimo()?.referente)?.id ?? sugeridos().referente);
		let desde = run(() => hoy);
		let hasta = run(() => fechaFin(hoy, periodo.hasta));
		let objetivo = "";
		let listo = "";
		let tareas = "";
		let todos = false;
		const iguales = derived(() => lider === referente && alumnos.length > 1);
		const faltan = derived(() => ultimo()?.tareas.filter((t) => t.estado !== "hecha").length ?? 0);
		const ejemplos = [
			{
				nombre: "Investigación",
				objetivo: "Responder una pregunta de investigación y explicar el resultado a la clase.",
				listo: "La conclusión usa dos datos verificables, incluye sus fuentes y se entiende sin leer las notas.",
				tareas: [
					"Elegir la pregunta y proponer una explicación",
					"Buscar y comparar dos datos de fuentes confiables",
					"Preparar una lámina con la conclusión",
					"Ensayar la presentación y repartir la palabra"
				]
			},
			{
				nombre: "Resolución de problemas",
				objetivo: "Resolver un problema de dos maneras y comparar los resultados.",
				listo: "Se entienden los datos, cada paso está justificado y se verificó el resultado.",
				tareas: [
					"Identificar los datos y la incógnita",
					"Desarrollar una primera estrategia",
					"Probar otro procedimiento",
					"Comparar y explicar las dos soluciones"
				]
			},
			{
				nombre: "Producción escrita",
				objetivo: "Escribir y publicar una recomendación de lectura para el curso.",
				listo: "El texto presenta una opinión, la fundamenta con un ejemplo y fue revisado por otra persona.",
				tareas: [
					"Elegir la lectura y a quién va dirigida",
					"Seleccionar un ejemplo del texto",
					"Redactar la recomendación",
					"Revisar el borrador con un compañero"
				]
			}
		];
		$$renderer.push(`<form method="POST" action="?/guardar"><!--[-->`);
		const each_array = ensure_array_like(Object.entries(campos));
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [k, v] = each_array[$$index];
			$$renderer.push(`<input type="hidden"${attr("name", k)}${attr("value", v)} class="svelte-peyf2r"/>`);
		}
		$$renderer.push(`<!--]--> <input type="hidden" name="operacion"${attr("value", inicio() ? "iniciar" : "roles")} class="svelte-peyf2r"/> <div class="columnas svelte-peyf2r">`);
		if (inicio()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<section class="svelte-peyf2r"><h2 class="svelte-peyf2r">Planificar el sprint ${escape_html((ultimo()?.numero ?? 0) + 1)}</h2> <p class="svelte-peyf2r">Acuerden qué van a entregar al terminar esta ronda de trabajo.</p> `);
			if (ultimo()?.cierre) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<aside class="svelte-peyf2r"><strong>Acuerdo anterior</strong><p class="svelte-peyf2r">${escape_html(ultimo().cierre.mejorar)}</p> `);
				if (faltan()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="svelte-peyf2r">Las ${escape_html(faltan())} tareas sin terminar pasarán al backlog para que elijan cuáles retomar.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></aside>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			{
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="plantillas svelte-peyf2r"><p class="svelte-peyf2r">Empezar con un ejemplo editable</p> <!--[-->`);
				const each_array_1 = ensure_array_like(ejemplos);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let e = each_array_1[$$index_1];
					$$renderer.push(`<button type="button" class="svelte-peyf2r">${escape_html(e.nombre)}</button>`);
				}
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--> <label class="svelte-peyf2r">Objetivo del sprint <textarea required="" name="objetivo" maxlength="240" rows="2" placeholder="¿Qué van a lograr en estas clases?" class="svelte-peyf2r">`);
			const $$body = escape_html(objetivo);
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</textarea></label> <label class="svelte-peyf2r">¿Cuándo está terminado? <textarea required="" name="listo" maxlength="240" rows="2" placeholder="Una condición observable que el equipo pueda comprobar." class="svelte-peyf2r">`);
			const $$body_1 = escape_html(listo);
			if ($$body_1) $$renderer.push(`${$$body_1}`);
			$$renderer.push(`</textarea></label> <div class="fechas svelte-peyf2r"><label class="svelte-peyf2r">Desde<input name="desde" type="date"${attr("min", ultimo()?.cierre?.fecha ?? periodo.desde)}${attr("max", periodo.hasta)}${attr("value", desde)} required="" class="svelte-peyf2r"/></label> <label class="svelte-peyf2r">Hasta inclusive<input name="hasta" type="date"${attr("min", desde > hoy ? desde : hoy)}${attr("max", periodo.hasta)}${attr("value", hasta)} required="" class="svelte-peyf2r"/></label></div> <label class="svelte-peyf2r">Tareas iniciales <span class="svelte-peyf2r">Opcional</span> <textarea rows="5" name="tareasIniciales" maxlength="1500" placeholder="Una tarea por línea" class="svelte-peyf2r">`);
			const $$body_2 = escape_html(tareas);
			if ($$body_2) $$renderer.push(`${$$body_2}`);
			$$renderer.push(`</textarea></label> <p class="svelte-peyf2r">Hasta 12 tareas, una por línea. Se reparten entre los integrantes y podés reasignarlas en el tablero.</p></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="svelte-peyf2r"><h2 class="svelte-peyf2r">Identidad y roles</h2> <label class="svelte-peyf2r">Nombre del equipo<input name="nombre"${attr("value", equipo.nombre)} maxlength="50" required="" class="svelte-peyf2r"/></label> <label class="svelte-peyf2r">Líder de equipo `);
		$$renderer.select({
			name: "lider",
			value: lider,
			required: true,
			class: ""
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_2 = ensure_array_like(alumnos);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let a = each_array_2[$$index_2];
				$$renderer.option({ value: a.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(a.nombre)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		}, "svelte-peyf2r");
		$$renderer.push(`</label> <p class="svelte-peyf2r">Facilita la daily, reparte la palabra y pide ayuda cuando el equipo se traba.</p> <label class="svelte-peyf2r">Referente de entrega `);
		$$renderer.select({
			name: "referente",
			value: referente,
			required: true,
			class: ""
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_3 = ensure_array_like(alumnos);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let a = each_array_3[$$index_3];
				$$renderer.option({ value: a.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(a.nombre)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		}, "svelte-peyf2r");
		$$renderer.push(`</label> <p class="svelte-peyf2r">Acuerda las prioridades con el docente y comprueba que el producto cumpla los criterios.</p> `);
		if (iguales()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="alerta svelte-peyf2r" role="alert">Elegí dos personas distintas para estos roles.</p>`);
		} else if (alumnos.length === 1) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p class="svelte-peyf2r">El único integrante activo cubre ambos roles.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (ultimo() && alumnos.length > 1) {
			$$renderer.push("<!--[0-->");
			if (inicio()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<aside class="svelte-peyf2r">Se sugirió una rotación para que otros compañeros practiquen la coordinación.</aside>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<button type="button" class="rotar svelte-peyf2r">Proponer rotación de roles</button>`);
			}
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (conjunto && inicio()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<aside class="svelte-peyf2r"><label class="check svelte-peyf2r"><input type="checkbox" name="todos" value="si"${attr("checked", todos, true)} class="svelte-peyf2r"/>Iniciar en los ${escape_html(cantidad)} equipos</label> <p class="svelte-peyf2r">Se comparte la consigna, el plazo y las tareas. Los demás equipos reciben roles iniciales propios que podés cambiar.</p></aside>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <button class="principal svelte-peyf2r"${attr("disabled", iguales(), true)}>${escape_html(!inicio() ? "Guardar roles" : "Iniciar sprint")}</button></section></div></form>`);
	});
}
//#endregion
//#region src/lib/components/RitualesScrum.svelte
function RitualesScrum($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { vista, sprint, alumnos, editable, campos, hoy } = $$props;
		const fecha = (dia) => dia.split("-").reverse().join("/");
		const nombre = (id) => alumnos.find((a) => a.id === id)?.nombre ?? "Integrante fuera del equipo actual";
		const reuniones = derived(() => [...sprint.dailies].sort((a, b) => b.fecha.localeCompare(a.fecha)));
		const actual = derived(() => reuniones().find((d) => d.fecha === hoy));
		const anterior = derived(() => reuniones().find((d) => d.fecha < hoy));
		const puedeAnotar = derived(() => editable && !sprint.cierre && alumnos.length > 0);
		const turno = derived(() => {
			const ultima = (id) => reuniones().find((d) => d.vocero === id)?.fecha ?? "";
			return [...alumnos].sort((a, b) => ultima(a.id).localeCompare(ultima(b.id)))[0];
		});
		const vocero = derived(() => alumnos.find((a) => a.id === actual()?.vocero) ?? turno());
		const hechas = derived(() => sprint.tareas.filter((t) => t.estado === "hecha"));
		const faltan = derived(() => sprint.tareas.filter((t) => t.estado === "hacer" || t.estado === "curso"));
		const backlog = derived(() => sprint.tareas.filter((t) => t.estado === "pendiente"));
		const comprometidas = derived(() => hechas().length + faltan().length);
		let enviando = false;
		let confirmar = false;
		const duracion = 180;
		let restante = duracion;
		let intervalo;
		const reloj = derived(() => String(Math.floor(restante / 60)).padStart(2, "0") + ":" + String(restante % 60).padStart(2, "0"));
		onDestroy(() => clearInterval(intervalo));
		function controles($$renderer) {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(Object.entries(campos));
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let [k, v] = each_array[$$index];
				$$renderer.push(`<input type="hidden"${attr("name", k)}${attr("value", v)}/>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<div class="rituales svelte-ln6uun">`);
		if (vista === "daily") {
			$$renderer.push("<!--[0-->");
			if (puedeAnotar()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="svelte-ln6uun"><div class="encabezado svelte-ln6uun"><div class="svelte-ln6uun"><h2 class="svelte-ln6uun">Daily · ${escape_html(fecha(hoy))}</h2> <p class="svelte-ln6uun">Que cada integrante cuente su avance. El vocero resume lo que acuerdan para esta clase.</p></div> <div class="reloj svelte-ln6uun"><span role="timer" aria-label="Tiempo restante" class="svelte-ln6uun">${escape_html(reloj())}</span> <button type="button" class="secundario svelte-ln6uun">${escape_html("Iniciar 3 min")}</button> `);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div> <div role="status" class="svelte-ln6uun">`);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> `);
				if (anterior()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="recordatorio svelte-ln6uun"><b>Acuerdo del ${escape_html(fecha(anterior().fecha))}</b> <p class="svelte-ln6uun">${escape_html(anterior().proximo)}</p> `);
					if (anterior().bloqueo) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="svelte-ln6uun"><strong>Para retomar</strong> · ${escape_html(anterior().bloqueo)}</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <form method="POST" action="?/guardar" class="svelte-ln6uun">`);
				controles($$renderer);
				$$renderer.push(`<!----> <input type="hidden" name="operacion" value="daily"/> <label class="svelte-ln6uun">Vocero de hoy <select name="vocero" required="" class="svelte-ln6uun"><!--[-->`);
				const each_array_1 = ensure_array_like(alumnos);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let alumno = each_array_1[$$index_1];
					$$renderer.option({
						value: alumno.id,
						selected: alumno.id === vocero()?.id
					}, ($$renderer) => {
						$$renderer.push(`${escape_html(alumno.nombre)}`);
					});
				}
				$$renderer.push(`<!--]--></select></label> `);
				if (actual()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="svelte-ln6uun">Ya hay una reunión de hoy. Si guardás, se actualizará este mismo registro.</p>`);
				} else if (anterior() && turno()) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<p class="svelte-ln6uun">Para rotar la palabra, hoy sugerimos a ${escape_html(turno().nombre)}.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="preguntas svelte-ln6uun"><label class="svelte-ln6uun">¿Qué logramos? <textarea rows="3" required="" maxlength="400" name="logro" placeholder="Medimos cuánta agua absorbe cada suelo." class="svelte-ln6uun">`);
				const $$body = escape_html(actual()?.logro ?? "");
				if ($$body) $$renderer.push(`${$$body}`);
				$$renderer.push(`</textarea></label> <label class="svelte-ln6uun">¿Qué haremos en esta clase? <textarea rows="3" required="" maxlength="400" name="proximo" placeholder="Comparar los resultados en un gráfico." class="svelte-ln6uun">`);
				const $$body_1 = escape_html(actual()?.proximo ?? "");
				if ($$body_1) $$renderer.push(`${$$body_1}`);
				$$renderer.push(`</textarea></label> <label class="svelte-ln6uun">¿Qué nos frena? <span class="svelte-ln6uun">(opcional)</span> <textarea rows="3" maxlength="400" name="bloqueo" placeholder="Necesitamos revisar las unidades con la profe." class="svelte-ln6uun">`);
				const $$body_2 = escape_html(actual()?.bloqueo ?? "");
				if ($$body_2) $$renderer.push(`${$$body_2}`);
				$$renderer.push(`</textarea></label></div> <button${attr("disabled", enviando, true)} class="svelte-ln6uun">${escape_html(actual() ? "Actualizar daily" : "Guardar daily")}</button></form></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <section class="svelte-ln6uun"><h2 class="svelte-ln6uun">Historial de reuniones · ${escape_html(reuniones().length)}</h2> `);
			const each_array_2 = ensure_array_like(reuniones());
			if (each_array_2.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let d = each_array_2[$$index_2];
					$$renderer.push(`<details${attr("open", !puedeAnotar() && d === reuniones()[0], true)} class="svelte-ln6uun"><summary class="svelte-ln6uun"><time${attr("datetime", d.fecha)}>${escape_html(fecha(d.fecha))}</time> · ${escape_html(nombre(d.vocero))} `);
					if (d.bloqueo) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span class="aviso svelte-ln6uun">Con obstáculo</span>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></summary> <dl><dt class="svelte-ln6uun">Avance</dt><dd class="svelte-ln6uun">${escape_html(d.logro)}</dd> <dt class="svelte-ln6uun">Próximo paso</dt><dd class="svelte-ln6uun">${escape_html(d.proximo)}</dd> `);
					if (d.bloqueo) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<dt class="svelte-ln6uun">Obstáculo</dt><dd class="svelte-ln6uun">${escape_html(d.bloqueo)}</dd>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></dl></details>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p class="svelte-ln6uun">Todavía no hay reuniones registradas para este sprint.</p>`);
			}
			$$renderer.push(`<!--]--></section>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<section class="svelte-ln6uun"><h2 class="svelte-ln6uun">Revisión del sprint ${escape_html(sprint.numero)}</h2> <p class="svelte-ln6uun">Comparen lo que hicieron con el criterio que acordaron al empezar.</p> <div class="recordatorio svelte-ln6uun"><b>¿Cuándo lo damos por terminado?</b> <p class="svelte-ln6uun">${escape_html(sprint.listo)}</p></div> <div class="balance svelte-ln6uun"><div><h3 class="svelte-ln6uun">Completadas · ${escape_html(hechas().length)} de ${escape_html(comprometidas())}</h3> `);
			const each_array_3 = ensure_array_like(hechas());
			if (each_array_3.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let tarea = each_array_3[$$index_3];
					$$renderer.push(`<article class="svelte-ln6uun"><strong>${escape_html(tarea.titulo)}</strong> <p class="svelte-ln6uun">${escape_html(tarea.evidencia)}</p></article>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p class="svelte-ln6uun">${escape_html(comprometidas() ? "Todavía no hay tareas terminadas." : "El equipo no seleccionó tareas para este sprint.")}</p>`);
			}
			$$renderer.push(`<!--]--></div> <div><h3 class="svelte-ln6uun">Sin terminar · ${escape_html(faltan().length)}</h3> `);
			const each_array_4 = ensure_array_like(faltan());
			if (each_array_4.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let tarea = each_array_4[$$index_4];
					$$renderer.push(`<article class="svelte-ln6uun"><strong>${escape_html(tarea.titulo)}</strong> <p class="svelte-ln6uun">${escape_html(tarea.estado === "curso" ? "En curso" : "Por hacer")}${escape_html(tarea.responsable ? " · " + nombre(tarea.responsable) : "")}</p></article>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push(`<p class="svelte-ln6uun">No quedan tareas en curso ni por hacer.</p>`);
			}
			$$renderer.push(`<!--]--> `);
			if (backlog().length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<details class="svelte-ln6uun"><summary class="svelte-ln6uun">Fuera del sprint · ${escape_html(backlog().length)}</summary> <ul class="svelte-ln6uun"><!--[-->`);
				const each_array_5 = ensure_array_like(backlog());
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let tarea = each_array_5[$$index_5];
					$$renderer.push(`<li class="svelte-ln6uun">${escape_html(tarea.titulo)}</li>`);
				}
				$$renderer.push(`<!--]--></ul></details>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div></section> `);
			if (sprint.cierre) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<section class="svelte-ln6uun"><h2 class="svelte-ln6uun">Retrospectiva · ${escape_html(fecha(sprint.cierre.fecha))}</h2> <dl><dt class="svelte-ln6uun">Qué mostramos y qué aprendimos</dt><dd class="svelte-ln6uun">${escape_html(sprint.cierre.producto)}</dd> <dt class="svelte-ln6uun">Qué queremos mantener</dt><dd class="svelte-ln6uun">${escape_html(sprint.cierre.mantener)}</dd> <dt class="svelte-ln6uun">Qué vamos a cambiar</dt><dd class="svelte-ln6uun">${escape_html(sprint.cierre.mejorar)}</dd></dl></section>`);
			} else if (editable) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<section class="svelte-ln6uun"><h2 class="svelte-ln6uun">Retrospectiva del equipo</h2> <p class="svelte-ln6uun">Escuchen a cada integrante. Acuerden una mejora concreta para probar en la próxima clase.</p> <form method="POST" action="?/guardar" class="svelte-ln6uun">`);
				controles($$renderer);
				$$renderer.push(`<!----> <input type="hidden" name="operacion" value="cerrar"/> <label class="svelte-ln6uun">¿Qué mostramos y qué aprendimos? <textarea name="producto" required="" rows="2" maxlength="400" placeholder="Mostramos el gráfico y explicamos por qué cambió la absorción." class="svelte-ln6uun"></textarea></label> <div class="balance svelte-ln6uun"><label class="svelte-ln6uun">¿Qué queremos mantener? <textarea name="mantener" required="" rows="3" maxlength="400" placeholder="Comparar las mediciones de a dos." class="svelte-ln6uun"></textarea></label> <label class="svelte-ln6uun">¿Qué vamos a cambiar? <textarea name="mejorar" required="" rows="3" maxlength="400" placeholder="Rotar quién mide y quién registra los datos." class="svelte-ln6uun"></textarea></label></div> <p class="svelte-ln6uun">Al cerrar, se conservarán el tablero y las reuniones en modo lectura. `);
				if (faltan().length || backlog().length) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`Si inician otro sprint, las tareas sin terminar y las que quedaron afuera pasarán a la lista de pendientes (backlog).`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></p> <label class="confirmar svelte-ln6uun"><input type="checkbox" required=""${attr("checked", confirmar, true)} class="svelte-ln6uun"/> Revisamos el trabajo y queremos cerrar este sprint.</label> <button${attr("disabled", enviando, true)} class="svelte-ln6uun">${escape_html("Guardar y cerrar sprint")}</button></form></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/lib/components/TableroScrum.svelte
function ocultos($$renderer, datos) {
	$$renderer.push(`<!--[-->`);
	const each_array = ensure_array_like(Object.entries(datos));
	for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
		let [k, v] = each_array[$$index];
		$$renderer.push(`<input type="hidden"${attr("name", k)}${attr("value", v)} class="svelte-h7mcnd"/>`);
	}
	$$renderer.push(`<!--]-->`);
}
function TableroScrum($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { tareas, alumnos, editable, campos } = $$props;
		const columnas = [
			{
				estado: "pendiente",
				nombre: "Backlog",
				ayuda: "Ideas y tareas para más adelante."
			},
			{
				estado: "hacer",
				nombre: "Por hacer",
				ayuda: "Tareas elegidas para este sprint."
			},
			{
				estado: "curso",
				nombre: "En curso",
				ayuda: "Tareas que el equipo ya empezó."
			},
			{
				estado: "hecha",
				nombre: "Hechas",
				ayuda: "Trabajos terminados con su evidencia."
			}
		];
		const paso = {
			pendiente: {
				texto: "Sumar al sprint",
				destino: "hacer"
			},
			hacer: {
				texto: "Empezar",
				destino: "curso"
			},
			curso: {
				texto: "Terminar",
				destino: "hecha"
			},
			hecha: {
				texto: "Reabrir",
				destino: "curso"
			}
		};
		const listas = derived(() => columnas.map((c) => ({
			...c,
			filas: tareas.filter((t) => t.estado === c.estado)
		})));
		const delSprint = derived(() => tareas.filter((t) => t.estado !== "pendiente").length);
		const terminadas = derived(() => tareas.filter((t) => t.estado === "hecha").length);
		const personas = derived(() => new Map(alumnos.map((a) => [a.id, a.nombre])));
		const limite = derived(() => tareas.length >= 200);
		let titulo = "";
		let estado = "hacer";
		let responsable = "";
		let evidencia = "";
		let contexto = {};
		let guardando = null;
		const ocupado = derived(() => guardando !== null);
		const requierePersona = derived(() => estado === "curso");
		const puedeGuardar = derived(() => editable && !ocupado() && !!titulo.trim());
		function requiereEdicion(tarea, destino) {
			return destino === "hecha" || destino === "curso" && (tarea.responsable === null || !personas().has(tarea.responsable));
		}
		$$renderer.push(`<section class="tablero svelte-h7mcnd" aria-label="Tablero de tareas del equipo"><div class="cabecera svelte-h7mcnd"><div class="avance svelte-h7mcnd"><h2 class="svelte-h7mcnd">Tareas del sprint</h2> `);
		if (delSprint()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="svelte-h7mcnd">${escape_html(terminadas())} de ${escape_html(delSprint())} terminadas</p> <progress aria-label="Tareas terminadas en este sprint"${attr("value", terminadas())}${attr("max", delSprint())} class="svelte-h7mcnd"></progress>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="svelte-h7mcnd">El sprint todavía no tiene tareas.</p>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (editable && !limite()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button class="principal svelte-h7mcnd" type="button"${attr("disabled", ocupado(), true)}><span aria-hidden="true">＋</span> Nueva tarea</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (editable && limite()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p>Este sprint ya tiene 200 tareas. Podés actualizar las que están en el tablero.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="columnas svelte-h7mcnd"${attr("aria-busy", ocupado())}><!--[-->`);
		const each_array_1 = ensure_array_like(listas());
		for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
			let columna = each_array_1[$$index_2];
			$$renderer.push(`<section${attr_class(`columna ${stringify(columna.estado)}`, "svelte-h7mcnd")}${attr("aria-label", columna.nombre)}><div class="titulo svelte-h7mcnd"><h3 class="svelte-h7mcnd">${escape_html(columna.nombre)}</h3> <span class="svelte-h7mcnd">${escape_html(columna.filas.length)}</span></div> `);
			if (columna.estado === "pendiente") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="ayuda svelte-h7mcnd">Quedan fuera de este sprint hasta que las sumes.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			const each_array_2 = ensure_array_like(columna.filas);
			if (each_array_2.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
					let t = each_array_2[$$index_1];
					const siguiente = paso[t.estado];
					const nombre = t.responsable === null ? "" : personas().get(t.responsable);
					$$renderer.push(`<article class="svelte-h7mcnd"><div class="fila svelte-h7mcnd"><h4 class="svelte-h7mcnd">${escape_html(t.titulo)}</h4> `);
					if (editable) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button type="button" class="editar svelte-h7mcnd"${attr("aria-label", "Editar tarea " + t.titulo)} title="Editar tarea"${attr("disabled", ocupado(), true)}>`);
						IconoLegajo($$renderer, {
							nombre: "agregar",
							size: 18
						});
						$$renderer.push(`<!----></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> <p class="persona svelte-h7mcnd">`);
					IconoLegajo($$renderer, {
						nombre: "grupos",
						size: 16
					});
					$$renderer.push(`<!----> ${escape_html(nombre || (t.responsable === null ? "Sin asignar" : "Revisar responsable"))}</p> `);
					if (t.evidencia) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<p class="evidencia svelte-h7mcnd"><strong class="svelte-h7mcnd">Evidencia</strong>${escape_html(t.evidencia)}</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (editable) {
						$$renderer.push("<!--[0-->");
						function control($$renderer) {
							if (guardando === t.id) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`Guardando…`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`${escape_html(siguiente.texto)} `);
								if (t.estado !== "hecha") {
									$$renderer.push("<!--[0-->");
									IconoLegajo($$renderer, {
										nombre: t.estado === "curso" ? "listo" : "flecha",
										size: 16
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							}
							$$renderer.push(`<!--]-->`);
						}
						if (requiereEdicion(t, siguiente.destino)) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<button type="button" class="mover svelte-h7mcnd"${attr("disabled", ocupado(), true)}${attr("aria-label", siguiente.texto + " · " + t.titulo)}>`);
							control($$renderer);
							$$renderer.push(`<!----></button>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<form method="POST" action="?/guardar">`);
							ocultos($$renderer, campos);
							$$renderer.push(`<!----> <input type="hidden" name="operacion" value="mover" class="svelte-h7mcnd"/> <input type="hidden" name="id"${attr("value", t.id)} class="svelte-h7mcnd"/> <input type="hidden" name="estado"${attr("value", siguiente.destino)} class="svelte-h7mcnd"/> <button type="submit" class="mover svelte-h7mcnd"${attr("disabled", ocupado(), true)}${attr("aria-label", siguiente.texto + " · " + t.titulo)}>`);
							control($$renderer);
							$$renderer.push(`<!----></button></form>`);
						}
						$$renderer.push(`<!--]-->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></article>`);
				}
			} else {
				$$renderer.push("<!--[!-->");
				if (columna.estado !== "pendiente") {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="ayuda svelte-h7mcnd">${escape_html(columna.ayuda)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--> `);
			if (editable && !limite() && columna.estado === "pendiente") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="idea svelte-h7mcnd"${attr("disabled", ocupado(), true)}><span aria-hidden="true" class="svelte-h7mcnd">＋</span> Agregar al backlog</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></section>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (editable) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<dialog${attr("aria-label", "Nueva tarea")} class="svelte-h7mcnd"><form method="POST" action="?/guardar" class="svelte-h7mcnd">`);
			ocultos($$renderer, contexto);
			$$renderer.push(`<!----> <input type="hidden" name="operacion" value="tarea" class="svelte-h7mcnd"/> <input type="hidden" name="id"${attr("value", "")} class="svelte-h7mcnd"/> <h2 class="svelte-h7mcnd">${escape_html("Nueva tarea")}</h2> <label class="svelte-h7mcnd">¿Qué hay que hacer? <input name="titulo"${attr("value", titulo)} maxlength="120" required="" placeholder="Ej. Comparar los resultados del experimento" class="svelte-h7mcnd"/></label> <label class="svelte-h7mcnd">Estado `);
			$$renderer.select({
				name: "estado",
				value: estado,
				class: ""
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_3 = ensure_array_like(columnas);
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let c = each_array_3[$$index_3];
					$$renderer.option({ value: c.estado }, ($$renderer) => {
						$$renderer.push(`${escape_html(c.estado === "pendiente" ? "Backlog · Para más adelante" : c.nombre)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			}, "svelte-h7mcnd");
			$$renderer.push(`</label> <label class="svelte-h7mcnd">Responsable${escape_html(requierePersona() ? " · Obligatorio" : "")} `);
			$$renderer.select({
				name: "responsable",
				value: responsable,
				required: requierePersona(),
				class: ""
			}, ($$renderer) => {
				$$renderer.option({ value: "" }, ($$renderer) => {
					$$renderer.push(`${escape_html(requierePersona() ? "Elegí un integrante" : "Sin asignar")}`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array_4 = ensure_array_like(alumnos);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let a = each_array_4[$$index_4];
					$$renderer.option({ value: String(a.id) }, ($$renderer) => {
						$$renderer.push(`${escape_html(a.nombre)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			}, "svelte-h7mcnd");
			$$renderer.push(`</label> <label class="svelte-h7mcnd">Evidencia${escape_html(" (opcional)")} <textarea name="evidencia" maxlength="300" rows="3"${attr("required", estado === "hecha", true)} placeholder="¿Qué produjo el equipo y dónde se puede revisar?" class="svelte-h7mcnd">`);
			const $$body = escape_html(evidencia);
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</textarea></label> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="acciones svelte-h7mcnd"><button type="button"${attr("disabled", ocupado(), true)} class="svelte-h7mcnd">Cancelar</button> <button type="submit" class="principal svelte-h7mcnd"${attr("disabled", !puedeGuardar(), true)}>${escape_html(ocupado() ? "Guardando…" : "Guardar tarea")}</button></div></form></dialog>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
//#endregion
//#region src/routes/agrupamientos/[id]/scrum/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const t = derived(() => data.trabajo);
		const p = derived(() => data.periodo);
		const grupo = derived(() => data.equipos[data.seleccion - 1]);
		const alumnos = derived(() => grupo().alumnos);
		const actual = derived(() => data.equipo.sprints.at(-1));
		const historial = derived(() => data.equipo.sprints.filter((s) => s.cierre).reverse());
		const puede = derived(() => data.disponibles);
		const url = derived(() => "/agrupamientos/" + t().id + "/scrum");
		const campos = derived(() => ({
			equipo: String(data.seleccion),
			grupoId: String(t().grupoId),
			revision: String(data.revision)
		}));
		const vencido = derived(() => p().finalizado || p().hasta < data.hoy);
		const fecha = (d) => d.split("-").reverse().join("/");
		const nombre = (id) => alumnos().find((a) => a.id === id)?.nombre ?? "Sin matrícula activa";
		const secciones = derived(() => [
			{
				id: "plan",
				titulo: !actual() ? "Planificar sprint" : actual().cierre ? "Nuevo sprint" : "Equipo y roles",
				visible: puede().iniciar || puede().roles
			},
			{
				id: "tablero",
				titulo: "Tablero",
				visible: !!actual()
			},
			{
				id: "daily",
				titulo: "Daily",
				visible: !!actual()
			},
			{
				id: "retro",
				titulo: "Revisión y retro",
				visible: !!actual()
			},
			{
				id: "historial",
				titulo: "Historial",
				visible: !!historial().length
			}
		].filter((v) => v.visible));
		const vista = derived(() => secciones().find((v) => v.id === data.consulta)?.id ?? (!actual() || puede().roles && !puede().rolesValidos ? "plan" : grupo().vencida || actual().cierre ? "retro" : "tablero"));
		const ruta = (n, v = "") => url() + "?equipo=" + n + (v ? "&vista=" + v : "");
		const disponibles = derived(() => data.equipos.filter((e) => e.alumnos.length).length);
		const conAyuda = derived(() => data.equipos.filter((e) => e.necesitaAyuda).length);
		function estado(e) {
			if (!e.alumnos.length) return "Sin matrícula activa";
			if (!e.numeroSprint) return "Sin iniciar";
			if (e.cerrada) return "Sprint cerrado";
			if (vencido() || e.vencida) return "Falta revisar";
			if (e.futura) return "Programado";
			if (e.necesitaAyuda) return "Pidió ayuda";
			return e.dailyHoy ? "Daily de hoy lista" : "Falta la daily";
		}
		head("19rsb1n", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Scrum · ${escape_html(t().titulo)} · Legajo</title>`);
			});
		});
		$$renderer.push(`<div class="scrum svelte-19rsb1n"><div class="volver svelte-19rsb1n"><a${attr("href", `/agrupamientos/scrum?curso=${stringify(t().curso)}`)} class="svelte-19rsb1n">← Trabajos de la materia</a> `);
		if (!vencido() && p().desde <= data.hoy) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", `/pizarra/${stringify(t().curso)}?tab=grupos&equipo=${stringify(t().grupoId)}`)} class="svelte-19rsb1n">Proyectar equipos y roles ↗</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		PestanasGrupos($$renderer, {
			scrum: true,
			id: t().id
		});
		$$renderer.push(`<!----> <header class="svelte-19rsb1n"><div><p class="materia svelte-19rsb1n">${escape_html(t().materia)} · ${escape_html(fecha(p().desde))} al ${escape_html(fecha(p().hasta))}</p> <h1 class="svelte-19rsb1n">${escape_html(t().titulo)}</h1></div> <span class="contador svelte-19rsb1n">${escape_html(disponibles())} ${escape_html(disponibles() === 1 ? "equipo" : "equipos")}${escape_html(conAyuda() ? " · " + conAyuda() + " con pedido de ayuda" : "")}</span></header> <nav class="equipos svelte-19rsb1n" aria-label="Elegir equipo"><!--[-->`);
		const each_array = ensure_array_like(data.equipos);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let e = each_array[$$index];
			$$renderer.push(`<a${attr("aria-current", e.numero === data.seleccion ? "page" : void 0)}${attr("href", ruta(e.numero))} data-sveltekit-noscroll="" class="svelte-19rsb1n"><strong>${escape_html(e.nombre)}</strong> <span${attr_class("estado svelte-19rsb1n", void 0, { "ayuda": e.necesitaAyuda })}>${escape_html(estado(e))}</span> `);
			if (e.numeroSprint) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="svelte-19rsb1n">Sprint ${escape_html(e.numeroSprint)} · ${escape_html(e.hechas)}/${escape_html(e.total)} hechas</span> <progress${attr("aria-label", "Tareas de " + e.nombre)}${attr("value", e.hechas)}${attr("max", e.total || 1)} class="svelte-19rsb1n"></progress>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<span class="svelte-19rsb1n">${escape_html(e.alumnos.length)} integrantes</span>`);
			}
			$$renderer.push(`<!--]--></a>`);
		}
		$$renderer.push(`<!--]--></nav> `);
		if (!alumnos().length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="aviso svelte-19rsb1n">Ya no quedan estudiantes activos en este equipo. Los registros se conservan.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="equipo svelte-19rsb1n"><h2 class="svelte-19rsb1n">${escape_html(grupo().nombre)}</h2> <ul class="svelte-19rsb1n"><!--[-->`);
			const each_array_1 = ensure_array_like(alumnos());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let a = each_array_1[$$index_1];
				$$renderer.push(`<li class="svelte-19rsb1n">${escape_html(a.nombre)} `);
				if (actual()?.lider === a.id) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<b class="svelte-19rsb1n">· Líder</b>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (actual()?.referente === a.id) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<b class="svelte-19rsb1n">· Entrega</b>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></li>`);
			}
			$$renderer.push(`<!--]--></ul></div> `);
			if (p().desde > data.hoy) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="aviso svelte-19rsb1n">Podrás iniciar el primer sprint el ${escape_html(fecha(p().desde))}, al comenzar este trabajo.</p>`);
			} else if (vencido() && !actual()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<p class="aviso svelte-19rsb1n">El trabajo terminó sin sprints para este equipo.</p>`);
			} else {
				$$renderer.push("<!--[-1-->");
				if (actual() && vista() !== "historial" && !(vista() === "plan" && actual().cierre)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<section class="objetivo svelte-19rsb1n"><div class="ronda svelte-19rsb1n"><strong class="svelte-19rsb1n">Sprint ${escape_html(actual().numero)}</strong> <span class="svelte-19rsb1n">${escape_html(fecha(actual().desde))} al ${escape_html(fecha(actual().hasta))}</span></div> <div><h2 class="svelte-19rsb1n">${escape_html(actual().objetivo)}</h2> <p class="svelte-19rsb1n"><strong>Se considera terminado cuando</strong> · ${escape_html(actual().listo)}</p></div></section>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (actual() && !actual().cierre && (vencido() || grupo().vencida)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="aviso svelte-19rsb1n">Terminó el plazo. Registrá la revisión y la retrospectiva para cerrar el sprint.</p>`);
				} else if (puede().roles && !puede().rolesValidos) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<p class="aviso svelte-19rsb1n">Cambió la matrícula. Volvé a asignar los roles para continuar.</p>`);
				} else if (grupo().futura && !grupo().cerrada) {
					$$renderer.push("<!--[2-->");
					$$renderer.push(`<p class="aviso svelte-19rsb1n">Podés planificar las tareas. La daily se habilita el ${escape_html(fecha(actual().desde))}.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (secciones().length > 1) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<nav aria-label="Etapas del trabajo" class="vistas svelte-19rsb1n"><!--[-->`);
					const each_array_2 = ensure_array_like(secciones());
					for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
						let opcion = each_array_2[$$index_2];
						$$renderer.push(`<a${attr("href", ruta(data.seleccion, opcion.id))}${attr("aria-current", vista() === opcion.id ? "page" : void 0)} data-sveltekit-noscroll="" class="svelte-19rsb1n">${escape_html(opcion.titulo)}</a>`);
					}
					$$renderer.push(`<!--]--></nav>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (form?.error) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p role="alert" class="aviso fallo svelte-19rsb1n">${escape_html(form.error)}</p>`);
				} else if (form?.ok) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<p role="status" class="aviso bien svelte-19rsb1n">${escape_html(form.ok)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <!---->`);
				if (vista() === "plan" && (puede().iniciar || puede().roles)) {
					$$renderer.push("<!--[0-->");
					PlanScrum($$renderer, {
						equipo: data.equipo,
						alumnos: alumnos(),
						hoy: data.hoy,
						periodo: p(),
						campos: campos(),
						conjunto: data.conjunto,
						cantidad: disponibles()});
				} else if (actual() && vista() === "tablero") {
					$$renderer.push("<!--[1-->");
					TableroScrum($$renderer, {
						tareas: actual().tareas,
						alumnos: alumnos(),
						editable: puede().tareas,
						campos: campos()
					});
				} else if (actual() && (vista() === "daily" || vista() === "retro")) {
					$$renderer.push("<!--[2-->");
					RitualesScrum($$renderer, {
						vista: vista(),
						sprint: actual(),
						alumnos: alumnos(),
						editable: vista() === "daily" ? puede().daily : puede().cerrar,
						campos: campos(),
						hoy: data.hoy
					});
					$$renderer.push(`<!----> `);
					if (actual().cierre && vista() === "retro" && puede().iniciar) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<a class="siguiente svelte-19rsb1n"${attr("href", ruta(data.seleccion, "plan"))}>Planificar el siguiente sprint →</a>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else if (vista() === "historial") {
					$$renderer.push("<!--[3-->");
					$$renderer.push(`<h2 class="svelte-19rsb1n">Sprints cerrados</h2> <!--[-->`);
					const each_array_3 = ensure_array_like(historial());
					for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
						let s = each_array_3[$$index_3];
						$$renderer.push(`<details class="svelte-19rsb1n"><summary class="svelte-19rsb1n">Sprint ${escape_html(s.numero)} · ${escape_html(s.objetivo)} · ${escape_html(fecha(s.cierre.fecha))}</summary> <p class="svelte-19rsb1n"><b>Líder</b> · ${escape_html(nombre(s.lider))}   <b>Entrega</b> · ${escape_html(nombre(s.referente))}</p> <p class="svelte-19rsb1n"><b>Criterio de cierre</b> · ${escape_html(s.listo)}</p> `);
						RitualesScrum($$renderer, {
							vista: "retro",
							sprint: s,
							alumnos: alumnos(),
							editable: false,
							campos: campos(),
							hoy: data.hoy
						});
						$$renderer.push(`<!----> `);
						RitualesScrum($$renderer, {
							vista: "daily",
							sprint: s,
							alumnos: alumnos(),
							editable: false,
							campos: campos(),
							hoy: data.hoy
						});
						$$renderer.push(`<!----></details>`);
					}
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				$$renderer.push(`<!---->`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-DPPCl03S.js.map
