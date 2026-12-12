import { R as head, V as escape_html, S as attr, W as ensure_array_like, T as attr_class } from './dev-CzbBizsw.js';
import './client-BbVAI6Gp.js';
import { E as EncabezadoInforme } from './EncabezadoInforme-msLHZ-uZ.js';
import { d as dia } from './comunicacion-Bo1pW2XD.js';
import { F as FichaPreceptor } from './FichaPreceptor-DfFav-Ze.js';
import './internal-DqDgbs2-.js';
import '@sveltejs/kit/internal';
import './chunk-BBx_TEkp.js';
import '@sveltejs/kit/internal/server';
import './state-CtH2HOUr.js';

//#region src/routes/preceptor/libro/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		const partes = [
			{
				id: "personal",
				nombre: "Personal de la institución"
			},
			{
				id: "estudiante",
				nombre: "Estudiante"
			},
			{
				id: "responsable",
				nombre: "Responsable familiar"
			}
		];
		head("1hplymc", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Libro disciplinario · Preceptoría</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-4"><div class="print:hidden"><h1 class="text-xl font-bold">Libro disciplinario</h1> <p class="text-sm text-gray-700">Cada amonestación genera un asiento. Consultá el original, firmá con tu cuenta y registrá las firmas en papel sin volver a cargar los hechos.</p></div> `);
		FichaPreceptor($$renderer, { ficha: data.ficha });
		$$renderer.push(`<!----> `);
		if (data.ficha.alumno && data.ficha.curso) {
			$$renderer.push("<!--[0-->");
			const alumno = data.ficha.alumno;
			const curso = data.ficha.curso;
			const consulta = "curso=" + curso.id + "&alumno=" + alumno.id;
			$$renderer.push(`<div class="flex flex-wrap items-center gap-3 print:hidden"><h2 class="font-semibold flex-auto">${escape_html(alumno.nombre)} · ${escape_html(curso.nombre)}</h2> `);
			if (data.unico) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<a class="btn-secondary"${attr("href", "/preceptor/libro?" + consulta)}>Todos los asientos</a>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <a class="btn-secondary"${attr("href", "/preceptor/familias?" + consulta)}>Informe familiar</a> <a class="btn-primary"${attr("href", "/preceptor/amonestaciones/nueva?cursoId=" + curso.id + "&alumnoId=" + alumno.id)}>Registrar amonestación</a></div> `);
			if (!data.registros.length) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p class="card">Sin amonestaciones en este curso.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (form?.error) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p role="alert" class="bg-red-50 text-red-900 rounded-xl p-3 print:hidden">${escape_html(form.error)}</p>`);
			} else if (data.registrado) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<p role="status" class="bg-emerald-50 text-emerald-900 rounded-xl p-3 print:hidden">Constancia registrada. Podés verificar las firmas debajo.</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <!--[-->`);
			const each_array = ensure_array_like(data.registros);
			for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
				let a = each_array[$$index_2];
				$$renderer.push(`<article${attr_class("card space-y-4 svelte-1hplymc", void 0, { "lista": !data.unico })}>`);
				if (data.unico) {
					$$renderer.push("<!--[0-->");
					EncabezadoInforme($$renderer, {
						titulo: "Libro disciplinario · Asiento " + a.id,
						subtitulo: alumno.nombre + " · " + curso.nombre
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="flex items-center flex-wrap gap-3"><h3 class="font-semibold flex-auto">${escape_html(dia(a.fecha))} · Amonestación ${escape_html(a.gravedad)}</h3> `);
				if (!data.unico) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="text-sm">${escape_html(a.firmas.length)} de 3 firmas</span> <a class="btn-secondary"${attr("href", "/preceptor/libro?" + consulta + "&asiento=" + a.id)}>Ver asiento ${escape_html(a.id)} y firmar</a>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<button type="button" class="btn-secondary print:hidden">Imprimir para firmar</button>`);
				}
				$$renderer.push(`<!--]--></div> <p class="whitespace-pre-line break-words text-sm">${escape_html(a.motivo)}</p> `);
				if (a.cambio) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p role="alert" class="text-red-800">El contenido difiere del asiento firmado. Revisá el original con Dirección antes de continuar.</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (data.unico) {
					$$renderer.push("<!--[0-->");
					if (a.acciones) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div class="print:hidden text-sm"><strong>Acciones sugeridas · uso interno</strong><p class="whitespace-pre-line">${escape_html(a.acciones)}</p></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <p class="text-sm text-gray-700">La firma de quien toma conocimiento acredita recepción. No implica conformidad con los hechos.</p> <div class="hidden print:block"><!--[-->`);
					const each_array_1 = ensure_array_like(partes);
					for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
						let p = each_array_1[$$index];
						$$renderer.push(`<p class="mt-12 border-t border-gray-500 pt-2">${escape_html(p.nombre)} · Firma, aclaración y fecha</p>`);
					}
					$$renderer.push(`<!--]--> <p class="mt-6">Tomo y folio _______________________</p></div> <section class="space-y-3 print:hidden"><h3 class="font-semibold">Firmas y constancias</h3> <p class="text-sm">Revisá el texto antes de imprimirlo. Si identifica a terceros, tratá el caso con Dirección por el circuito reservado. No entregues tu sesión a otras personas.</p> <!---->`);
					{
						$$renderer.push(`<!--[-->`);
						const each_array_2 = ensure_array_like(partes);
						for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
							let p = each_array_2[$$index_1];
							const firma = a.firmas.find((f) => f.parte === p.id);
							const personal = p.id === "personal";
							$$renderer.push(`<div class="p-4 border rounded-xl border-gray-200"><h4 class="font-semibold">${escape_html(p.nombre)}</h4> `);
							if (firma) {
								$$renderer.push("<!--[0-->");
								$$renderer.push(`<p class="text-sm text-emerald-900">${escape_html(personal ? "Firmó" : "Registró la firma en papel")} ${escape_html(firma.agente)} · ${escape_html(firma.fecha)} `);
								if (firma.folio) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`· Referencia ${escape_html(firma.folio)}`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></p>`);
							} else if (a.cambio || !personal && !a.firmas.some((f) => f.parte === "personal")) {
								$$renderer.push("<!--[1-->");
								$$renderer.push(`<p class="text-sm text-gray-600">Pendiente de la firma del personal y la revisión del asiento.</p>`);
							} else {
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<form${attr("action", "?/firmar&" + consulta + "&asiento=" + a.id)} method="POST" class="space-y-3 mt-2"><input type="hidden" name="parte"${attr("value", p.id)}/> <input type="hidden" name="huella"${attr("value", a.huella)}/> `);
								if (!personal) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`<label class="block max-w-sm"><span class="form-label">Tomo o folio de la firma de ${escape_html(p.nombre.toLowerCase())}</span> <input type="text" required="" name="folio" placeholder="Ej. Tomo 2 / Folio 18" maxlength="60" class="form-input"/></label>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> <label class="flex items-start gap-3 text-sm"><input type="checkbox" class="w-5 h-5 shrink-0" name="conforme" value="si" required=""/> `);
								if (personal) {
									$$renderer.push("<!--[0-->");
									$$renderer.push(`Revisé este asiento y lo firmo con mi cuenta de ${escape_html(data.usuario?.nombre)}.`);
								} else {
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`Verifiqué la identidad y la firma de ${escape_html(p.nombre.toLowerCase())} en el original que conserva la escuela.`);
								}
								$$renderer.push(`<!--]--></label> <button type="submit" class="btn-primary">${escape_html(personal ? "Firmar asiento" : "Registrar firma de " + p.nombre.toLowerCase())}</button></form>`);
							}
							$$renderer.push(`<!--]--></div>`);
						}
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!----> <p class="text-xs text-gray-600">Se registra la cuenta, la fecha y la versión del asiento. La constancia interna no equivale a una firma digital certificada. Conservá el original firmado. Las constancias no se sobrescriben.</p></section>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></article>`);
			}
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-Cw4BcmfX.js.map
