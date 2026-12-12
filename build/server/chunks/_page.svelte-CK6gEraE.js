import { R as head, S as attr, V as escape_html } from './dev-CzbBizsw.js';
import { F as FUENTES, H as HojaDeRuta } from './HojaDeRuta-CLuTm_CE.js';
import './rutas-C3dZcd8-.js';

//#region src/routes/gabinete/guia/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		head("1vrv76x", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Guía de apoyos · Gabinete</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><header class="flex flex-wrap gap-3 justify-between items-center"><div><h2 class="text-2xl font-bold text-indigo-900">Hoja de ruta del gabinete</h2> <p class="mt-1 text-sm text-gray-600">Secundaria · Guía de apoyos · Revisión de diciembre de 2026</p></div> <button type="button" class="rounded-lg border border-indigo-300 bg-white px-3 py-3 text-sm font-semibold text-indigo-800 print:hidden">Imprimir ruta</button></header> <div class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><h3 class="font-bold">Primero, cuidar al estudiante</h3> <p class="mt-1">Si hay violencia, acoso o posible vulneración de derechos, priorizá el resguardo, escuchá en privado y activá con dirección el protocolo correspondiente sin esperar la próxima revisión. Evitá exponerlo o juntarlo con quien lo agrede.</p> <a class="mt-2 inline-block font-semibold underline underline-offset-2"${attr("href", FUENTES.cordoba.url)} target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Guía provincial de Córdoba · Acoso entre pares, pp. 23–25 ↗</a></div> <p class="text-sm leading-relaxed text-gray-700">Partí de una fortaleza y una dificultad observable. Contrastá lo que cuenta el estudiante con una producción y la observación docente. Los pasos y metas son ejemplos adaptables. Cada ruta explica qué se investigó y con quiénes.</p> <!---->`);
		HojaDeRuta($$renderer, { inicio: data.inicio });
		$$renderer.push(`<!----> <section class="card space-y-3 text-sm text-gray-700"><h3 class="text-lg font-semibold text-indigo-900">Del acuerdo a la revisión</h3> <p><strong>Antes de empezar.</strong> En <a class="font-semibold text-indigo-700 underline" href="/gabinete/por-materia">Trayectorias</a>, buscá tareas del mismo objetivo y escala. Anotá el punto de partida, la meta acordada, quién hará cada paso, la fecha y cómo sabrán si ayudó. Reutilizá las notas ya cargadas en Moodle.</p> <p><strong>En el caso.</strong> Abrí la ruta y elegí «Preparar borrador en Acuerdos». Adaptalo al estudiante. Registrá qué se hizo realmente y separá si el apoyo se ofreció, si se usó y cómo resultó. El equipo decide qué puede compartirse con la familia.</p> <ul class="grid gap-2 rounded-lg bg-indigo-50 p-4"><li><strong>Mejora sostenida.</strong> Confirmá con el estudiante si la ayuda es útil. Probá la habilidad en otra tarea y acordá qué mantener.</li> <li><strong>Datos insuficientes.</strong> Comprobá oportunidades, accesibilidad y aplicación del apoyo antes de sacar conclusiones. Una actividad pendiente sigue sin calificación.</li> <li><strong>Sin avance o con malestar.</strong> Revisá la barrera, modificá una variable y fijá otra observación. Si hay malestar, detené la práctica que lo genera y actuá con el equipo.</li></ul> <p>Los recordatorios de Legajo son configuraciones locales de ${escape_html(data.dias[1])}, ${escape_html(data.dias[2])} y ${escape_html(data.dias[3])} días para los niveles 1, 2 y 3. Elegí una fecha adecuada para cada caso. Los plazos y puntajes de la app carecen de validación clínica o predictiva.</p> <p>La revisión de tareas orienta la enseñanza. Un cambio de nota aislado no demuestra que un apoyo haya causado la mejora. Un sociograma o una alerta tampoco permiten diagnosticar.</p> <div class="flex flex-wrap gap-4 font-semibold text-indigo-800 print:hidden"><a${attr("href", FUENTES.progreso.url)} target="_blank" rel="noreferrer noopener" class="underline">Seguimiento de metas · NCII ↗</a> <a href="/gabinete/casos" class="underline">Abrir casos del gabinete</a></div></section></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-CK6gEraE.js.map
