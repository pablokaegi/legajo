import { S as attr, V as escape_html, W as ensure_array_like } from './dev-CzbBizsw.js';
import './client-ahRyHaKb.js';

//#region src/routes/institucional/salidas/FichaSalida.svelte
function FichaSalida($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { hoy, cursos, salida } = $$props;
		$$renderer.push(`<form method="POST"${attr("action", salida ? "?/editar" : void 0)} class="card space-y-4">`);
		if (salida) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm font-semibold">${escape_html(salida.cursoNombre)}</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<label class="form-label">Curso de Moodle <select name="cursoMoodleId" class="form-input" required="">`);
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`Elegí el curso del viaje`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(cursos ?? []);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let c = each_array[$$index];
				$$renderer.option({ value: c.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(c.nombre)}`);
				});
			}
			$$renderer.push(`<!--]--></select></label> <p class="text-xs text-gray-600">Este curso determina la nómina y los permisos. Si viajan varios cursos, creá una salida por curso.</p>`);
		}
		$$renderer.push(`<!--]--> <label class="form-label">Actividad <input name="titulo" required="" maxlength="200" class="form-input"${attr("value", salida?.titulo ?? "")} placeholder="Visita al museo de Ciencias"/></label> <label class="form-label">Destino <input name="destino" required="" maxlength="300"${attr("value", salida?.destino ?? "")} class="form-input"/></label> <p class="text-xs text-gray-600">La familia verá actividad, destino y fecha. No incluyas datos personales en esos campos.</p> <div class="grid gap-3 sm:grid-cols-2"><label class="form-label">Fecha <input type="date" name="fecha" required=""${attr("min", hoy)}${attr("value", salida?.fecha ?? "")} class="form-input"/></label> <label class="form-label">Docente responsable <input name="responsableNombre" required="" maxlength="200"${attr("value", salida?.responsableNombre ?? "")} class="form-input"/></label> <label class="form-label">Cantidad estimada de estudiantes <input type="number" name="cantidadAlumnos" min="1" max="500"${attr("value", salida?.cantidadAlumnos ?? "")} class="form-input"/></label> <label class="form-label">Costo estimado por estudiante <input name="costoEstimado" maxlength="50"${attr("value", salida?.costoEstimado ?? "")} class="form-input"/></label></div> <label class="form-label">Descripción para la autorización impresa <textarea name="descripcion" rows="3" maxlength="3000" class="form-input">`);
		const $$body = escape_html(salida?.descripcion ?? "");
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</textarea></label> <label class="form-label">Notas internas <textarea name="notas" rows="2" maxlength="2000" class="form-input">`);
		const $$body_1 = escape_html(salida?.notas ?? "");
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</textarea></label> <button type="submit" class="btn-primary">${escape_html(salida ? "Guardar cambios" : "Guardar borrador")}</button></form>`);
	});
}

export { FichaSalida as F };
//# sourceMappingURL=FichaSalida-int1w4qG.js.map
