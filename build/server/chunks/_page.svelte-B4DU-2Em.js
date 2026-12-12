import { R as head, V as escape_html, S as attr } from './dev-CzbBizsw.js';
import { t as tokenValido } from './salidas2-DO1Wa3QQ.js';
import { a as afterNavigate, r as replaceState } from './client-BbVAI6Gp.js';
import './db-DA1orqoS.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-BzGP6BN0.js';
import 'drizzle-orm';
import './cursos-DeIH_P4j.js';
import './rest-qugARKMk.js';
import './gestionEscolar-DdwFPDMF.js';
import '@sveltejs/kit';
import './fecha-DpvwGxIW.js';
import 'zod';
import 'node:crypto';
import './internal-DqDgbs2-.js';
import '@sveltejs/kit/internal';
import '@sveltejs/kit/internal/server';

//#region src/routes/autorizar/[token]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		let clave = "";
		let listo = false;
		let ocupado = false;
		let salida = null;
		let aviso = "";
		let recibido = false;
		afterNavigate(() => {
			const valor = window.location.hash.slice(1);
			if (valor || !listo) {
				clave = data.habilitado && tokenValido(valor) ? valor : "";
				salida = null;
				aviso = "";
				recibido = false;
			}
			listo = true;
			if (valor) replaceState();
		});
		head("1x807wy", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Autorización de salida · ${escape_html(data.institucion.nombre)}</title>`);
			});
			$$renderer.push(`<meta name="robots" content="noindex,nofollow,noarchive"/> <meta name="referrer" content="same-origin"/>`);
		});
		$$renderer.push(`<div class="min-h-screen bg-gray-50 px-4 py-8"><main class="max-w-lg mx-auto bg-white border rounded-xl overflow-hidden shadow-sm"><header class="bg-indigo-800 text-white px-5 py-4"><p class="text-sm">${escape_html(data.institucion.nombre)} · ${escape_html(data.institucion.nivel)}</p> <h1 class="text-xl font-semibold">Autorización de salida</h1></header> <div class="p-5 space-y-4 text-sm"><p class="rounded-lg bg-amber-50 p-3 text-amber-900">Esta es una demostración. Usá datos ficticios y evitá adjuntar documentos, firmas o fotos reales.</p> `);
		if (recibido || form?.ok) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p role="status" class="font-semibold text-green-800">Documento recibido para revisión por la escuela.</p> <p>La entrega está cerrada. Consultá a preceptoría para confirmar la participación.</p>`);
		} else if (!listo) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<p>Abrí el enlace personal que te envió el colegio con JavaScript habilitado.</p>`);
		} else if (!clave) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`<p>Abrí el enlace completo en el mensaje de la escuela. Si es anterior a la actualización, pedí a preceptoría un enlace nuevo.</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			if (aviso || form?.error) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p role="alert" class="text-red-700">${escape_html(aviso || form?.error)}</p>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (!salida) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<p>Este enlace es personal. Si no sos el adulto responsable o recibiste el mensaje por error, cerrá esta página y avisá al colegio.</p> <form method="POST" action="?/consultar"><button class="btn-primary w-full"${attr("disabled", ocupado, true)}>${escape_html("Consultar la salida")}</button></form>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="rounded-lg bg-gray-50 p-3 space-y-1"><h2 class="font-semibold text-base">${escape_html(salida.titulo)}</h2> <p>${escape_html(salida.destino)} · ${escape_html(salida.fecha.split("-").reverse().join("/"))}</p></div> <p>Adjuntá una copia de la autorización en papel que te entregó la escuela. Revisá el archivo y la fecha. El enlace se cierra al enviar el documento o al finalizar el día de la salida.</p> <form method="POST" action="?/subir" enctype="multipart/form-data" class="space-y-4"><label class="block font-medium">Documento firmado · PDF, JPG, PNG o WebP de hasta 10 MB <input type="file" name="archivo" accept=".pdf,.jpg,.jpeg,.png,.webp" required="" class="form-input mt-2"/></label> <label class="flex items-start gap-2"><input type="checkbox" required="" name="confirmar" value="1"/> `);
				if (data.institucion.alere) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`Simulo la entrega como responsable del estudiante. Verifiqué que el archivo de prueba corresponde a esta salida y no contiene datos ni firmas reales.`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`Soy responsable del estudiante y verifiqué que la autorización corresponde a esta salida.`);
				}
				$$renderer.push(`<!--]--></label> <button class="btn-primary w-full"${attr("disabled", ocupado, true)}>${escape_html("Presentar documento")}</button></form>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div></main></div>`);
	});
}

export { _page as default };
//# sourceMappingURL=_page.svelte-B4DU-2Em.js.map
