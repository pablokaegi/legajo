import { W as ensure_array_like, S as attr, V as escape_html, K as derived } from './dev-CzbBizsw.js';
import { N as NIVELES, e as elegirRuta, R as RUTAS } from './rutas-C3dZcd8-.js';

//#region src/lib/gabinete/evidencia.ts
var FUENTES = {
	cordoba: {
		cita: "Ministerio de Educación de Córdoba · AcompañarCBA (2026)",
		tipo: "Guía provincial",
		titulo: "Intervención en protección ante situaciones complejas. Acoso entre pares, pp. 23 a 25.",
		url: "https://www.igualdadycalidadcba.gov.ar/SIPEC-CBA/SFI/DGBE/doc/GuiaInterProtSitVidaEsc-UNIFICADO-2026-03-02.pdf"
	},
	conducta: {
		cita: "Education Endowment Foundation (2019)",
		tipo: "Guía de práctica",
		titulo: "Improving Behaviour in Schools · Recomendaciones para primaria y secundaria.",
		url: "https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/behaviour"
	},
	colaboracion: {
		cita: "Van Ryzin y Roseth (2018) · Journal of Educational Psychology",
		tipo: "Ensayo por escuelas",
		titulo: "Aprendizaje cooperativo, relaciones entre pares y victimización en secundaria inicial.",
		url: "https://pubmed.ncbi.nlm.nih.gov/30911200/"
	},
	asientos: {
		cita: "van den Berg y Stoltz (2018) · Journal of Emotional and Behavioral Disorders",
		tipo: "Ensayo aleatorizado",
		titulo: "Inclusión social mediante la distribución de asientos. Ver resultados y discusión.",
		url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5815425/"
	},
	sinclair: {
		cita: "Sinclair, Christenson, Evelo y Hurley (1998) · Exceptional Children, 65(1)",
		tipo: "Estudio original",
		titulo: "Continuidad del acompañamiento al ingresar en secundaria superior.",
		url: "https://doi.org/10.1177/001440299806500101"
	},
	permanencia: {
		cita: "What Works Clearinghouse (2015)",
		tipo: "Revisión de intervenciones",
		titulo: "Check & Connect · Cuadro de efectos en permanencia, avance y finalización, pp. 1–2.",
		url: "https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_checkconnect_050515.pdf"
	},
	heppen: {
		cita: "Heppen y colaboradores (2018) · Journal of Research on Educational Effectiveness",
		tipo: "Ensayo aleatorizado",
		titulo: "Evaluación de Check & Connect en estudiantes de secundaria de educación general.",
		url: "https://files.eric.ed.gov/fulltext/ED604474.pdf"
	},
	mentor: {
		cita: "University of Minnesota · Institute on Community Integration",
		tipo: "Manual de implementación",
		titulo: "Practice Profile for the Check & Connect Mentor · Tareas del referente y frecuencia.",
		url: "https://checkandconnect.umn.edu/training/Mentor_Practice_Profile.pdf"
	},
	hawken: {
		cita: "Hawken y Horner (2003) · Journal of Behavioral Education, 12(3)",
		tipo: "Estudio de caso único con líneas de base múltiples",
		titulo: "Evaluación de una intervención focalizada dentro del apoyo conductual escolar.",
		url: "https://doi.org/10.1023/A:1025512411930"
	},
	cico: {
		cita: "Park y Blair (2020) · Education and Treatment of Children",
		tipo: "Metaanálisis",
		titulo: "Check-In/Check-Out en escuelas · Seis estudios con diseños grupales.",
		url: "https://eric.ed.gov/?id=EJ1276777"
	},
	adolescentes: {
		cita: "Flannery y colaboradores (2024) · Behavioral Disorders",
		tipo: "Ensayo piloto",
		titulo: "Adaptación de Check-In/Check-Out al ingreso a la secundaria superior.",
		url: "https://files.eric.ed.gov/fulltext/EJ1421275.pdf"
	},
	vinculo: {
		cita: "Roorda y colaboradores (2017) · School Psychology Review",
		tipo: "Metaanálisis",
		titulo: "Vínculo afectivo docente, compromiso y rendimiento. Actualiza la revisión de 2011.",
		url: "https://eric.ed.gov/?id=EJ1156223"
	},
	emr: {
		cita: "Duong y colaboradores (2019) · School Psychology",
		tipo: "Ensayo aleatorizado",
		titulo: "Formación docente para establecer, mantener y reparar el vínculo con estudiantes.",
		url: "https://eric.ed.gov/?id=ED605754"
	},
	tutoria: {
		cita: "Education Endowment Foundation · Teaching and Learning Toolkit",
		tipo: "Síntesis de estudios",
		titulo: "Peer tutoring · Práctica entre pares, formación de tutores y alcance académico.",
		url: "https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/peer-tutoring"
	},
	lectura: {
		cita: "What Works Clearinghouse (2022) · Guía 29",
		tipo: "Guía con evaluación de evidencia",
		titulo: "Lectura de 4.º a 9.º grado · Recomendación 3, comprensión de textos.",
		url: "https://ies.ed.gov/ncee/wwc/PracticeGuide/29"
	},
	escritura: {
		cita: "What Works Clearinghouse (2016, revisión de 2019) · Guía 22",
		tipo: "Guía con evaluación de evidencia",
		titulo: "Escritura en secundaria · Recomendación 1, modelar, practicar y reflexionar.",
		url: "https://ies.ed.gov/ncee/WWC/PracticeGuide/22/Published"
	},
	problemas: {
		cita: "What Works Clearinghouse (2012, revisión de 2018) · Guía 16",
		tipo: "Guía con evaluación de evidencia",
		titulo: "Problemas matemáticos de 4.º a 8.º grado · Recomendaciones 2 y 3.",
		url: "https://ies.ed.gov/ncee/wwc/practiceguide/16"
	},
	intensificar: {
		cita: "National Center on Intensive Intervention",
		tipo: "Marco de trabajo",
		titulo: "Data-Based Individualization · Ajustar la enseñanza según la respuesta observada.",
		url: "https://intensiveintervention.org/data-based-individualization"
	},
	progreso: {
		cita: "National Center on Intensive Intervention",
		tipo: "Guía técnica",
		titulo: "Seguimiento del progreso y definición de metas.",
		url: "https://intensiveintervention.org/data-based-individualization/progress-monitoring"
	},
	familia: {
		cita: "Hill y Tyson (2009) · Developmental Psychology, 45(3)",
		tipo: "Metaanálisis",
		titulo: "Participación familiar y desempeño académico en secundaria inicial.",
		url: "https://pubmed.ncbi.nlm.nih.gov/19413429/"
	},
	abandono: {
		cita: "What Works Clearinghouse (2017) · Guía 24",
		tipo: "Guía con evaluación de evidencia",
		titulo: "Prevención del abandono en secundaria · Seguimiento y apoyo individual.",
		url: "https://ies.ed.gov/ncee/wwc/practiceguide/24"
	}
};
//#endregion
//#region src/lib/components/HojaDeRuta.svelte
function HojaDeRuta($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { inicio = "asistencia", nivel, aplicar } = $$props;
		let eleccion = null;
		const ruta = derived(() => elegirRuta(eleccion ?? inicio, nivel));
		const opciones = derived(() => RUTAS.filter((r) => r.nivel === ruta().nivel));
		let fuentesAbiertas = false;
		$$renderer.push(`<div class="hoja svelte-5aamz7"><div class="selector print:hidden svelte-5aamz7">`);
		if (!nivel) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="niveles svelte-5aamz7" role="group" aria-label="Intensidad del apoyo"><!--[-->`);
			const each_array = ensure_array_like([
				1,
				2,
				3
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let n = each_array[$$index];
				$$renderer.push(`<button type="button"${attr("aria-pressed", ruta().nivel === n)} class="svelte-5aamz7"><span class="svelte-5aamz7">Nivel ${escape_html(n)}</span> ${escape_html(NIVELES[n])}</button>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<p class="text-sm font-semibold">Nivel ${escape_html(nivel)} · ${escape_html(NIVELES[nivel])}</p>`);
		}
		$$renderer.push(`<!--]--> <label for="motivo-guia" class="svelte-5aamz7">¿Qué observó el equipo?</label> `);
		$$renderer.select({
			class: "form-input",
			id: "motivo-guia",
			value: nivel && !eleccion ? "" : ruta().id,
			onchange: (e) => eleccion = e.currentTarget.value
		}, ($$renderer) => {
			if (nivel) {
				$$renderer.push("<!--[0-->");
				$$renderer.option({
					value: "",
					disabled: true
				}, ($$renderer) => {
					$$renderer.push(`Elegí una situación observada`);
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--><!--[-->`);
			const each_array_1 = ensure_array_like(opciones());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let r = each_array_1[$$index_1];
				$$renderer.option({ value: r.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(r.motivo)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		}, "svelte-5aamz7");
		$$renderer.push(` <p class="aclaracion svelte-5aamz7">El nivel orienta la consulta. Confirmá la situación con el estudiante antes de elegir un apoyo. Los pasos y las metas son propuestas locales.</p></div> `);
		if (!nivel || eleccion) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<article aria-labelledby="nombre-ruta" class="svelte-5aamz7"><header aria-live="polite" class="svelte-5aamz7"><p class="ceja svelte-5aamz7">Nivel ${escape_html(ruta().nivel)} · Apoyo ${escape_html(NIVELES[ruta().nivel].toLowerCase())}</p> <h3 id="nombre-ruta" class="svelte-5aamz7">${escape_html(ruta().estrategia)}</h3> <p class="svelte-5aamz7">${escape_html(ruta().responsable)}</p></header> <div class="pasos svelte-5aamz7"><section class="svelte-5aamz7"><h4 class="svelte-5aamz7"><span class="svelte-5aamz7">1</span> Confirmar la barrera</h4><p>${escape_html(ruta().comprobar)}</p></section> <section class="svelte-5aamz7"><h4 class="svelte-5aamz7"><span class="svelte-5aamz7">2</span> Probar en la escuela</h4> <ol class="svelte-5aamz7"><!--[-->`);
			const each_array_2 = ensure_array_like(ruta().acciones);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let accion = each_array_2[$$index_2];
				$$renderer.push(`<li class="svelte-5aamz7">${escape_html(accion)}</li>`);
			}
			$$renderer.push(`<!--]--></ol></section> <section class="svelte-5aamz7"><h4 class="svelte-5aamz7"><span class="svelte-5aamz7">3</span> Medir el cambio</h4> <p>${escape_html(ruta().indicador)}</p> <p class="ejemplo svelte-5aamz7"><b class="svelte-5aamz7">Ejemplo de meta local</b> ${escape_html(ruta().ejemplo)}</p></section> <section class="svelte-5aamz7"><h4 class="svelte-5aamz7"><span class="svelte-5aamz7">4</span> Revisar con el estudiante</h4><p>${escape_html(ruta().revisar)}</p></section></div> <aside class="svelte-5aamz7"><b class="svelte-5aamz7">Cuándo tener especial cuidado</b>${escape_html(ruta().cautela)}</aside> <section class="evidencia svelte-5aamz7"><h4 class="svelte-5aamz7">Qué respalda la investigación</h4> <p>${escape_html(ruta().respaldo)}</p> <details${attr("open", fuentesAbiertas, true)} class="svelte-5aamz7"><summary class="svelte-5aamz7">Consultar fuentes (${escape_html(ruta().fuentes.length)})</summary> <!--[-->`);
			const each_array_3 = ensure_array_like(ruta().fuentes);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				const f = FUENTES[each_array_3[$$index_3]];
				$$renderer.push(`<a class="fuente svelte-5aamz7"${attr("href", f.url)} target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer"><small class="svelte-5aamz7">${escape_html(f.tipo)}</small> <strong class="svelte-5aamz7">${escape_html(f.cita)} ↗</strong> <span>${escape_html(f.titulo)}</span></a>`);
			}
			$$renderer.push(`<!--]--></details> <p class="solo-impresion svelte-5aamz7">${escape_html(ruta().fuentes.map((id) => FUENTES[id].cita).join(" · "))}</p></section> `);
			if (aplicar) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="pie print:hidden svelte-5aamz7"><button type="button" class="btn-primary svelte-5aamz7">Preparar borrador en Acuerdos</button> <p class="aclaracion svelte-5aamz7">Revisá la propuesta y completá la meta antes de guardar. No cambia el nivel ni envía mensajes.</p></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></article>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { FUENTES as F, HojaDeRuta as H };
//# sourceMappingURL=HojaDeRuta-CLuTm_CE.js.map
