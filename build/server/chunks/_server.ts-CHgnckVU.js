import { o as obtenerHistorialFiltrado } from './observaciones-Dh2myNTs.js';
import { o as origenObservacion, i as indicadoresClase } from './familia-CShVUKsA.js';
import { json } from '@sveltejs/kit';
import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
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
import './fecha2-C5R1YQ7I.js';
import 'zod';

//#region src/lib/server/services/export.ts
var CONDUCTA_LABELS = [
	"",
	"Muy bajo",
	"Bajo",
	"Regular",
	"Bueno",
	"Excelente"
];
var puntaje = (valor) => valor == null ? "—" : valor + "/5";
var conducta = (valor) => valor == null ? "Sin observar" : puntaje(valor) + " (" + (CONDUCTA_LABELS[valor] ?? "") + ")";
var siNo = (valor) => valor == null ? "—" : valor ? "Sí" : "No";
function generarPDF(observaciones, titulo) {
	return new Promise((resolve, reject) => {
		const doc = new PDFDocument({
			margin: 40,
			size: "A4"
		});
		const chunks = [];
		doc.on("data", (chunk) => chunks.push(chunk));
		doc.on("end", () => resolve(Buffer.concat(chunks)));
		doc.on("error", reject);
		doc.fontSize(18).font("Helvetica-Bold").text(titulo, { align: "center" });
		doc.moveDown(.5);
		doc.fontSize(9).font("Helvetica").text(`Generado: ${(/* @__PURE__ */ new Date()).toLocaleDateString("es-AR")} — ${observaciones.length} registro/s`);
		doc.moveDown(1);
		for (const obs of observaciones) {
			const encabezado = [
				obs.fecha,
				obs.alumnoNombre,
				obs.cursoNombre,
				origenObservacion(obs)
			].join(" · ");
			const indicadores = indicadoresClase(obs).map((i) => i.texto).join("   /   ");
			const nota = obs.observacionTexto ? "Nota interna · " + obs.observacionTexto : "";
			const alto = doc.font("Helvetica-Bold").fontSize(10).heightOfString(encabezado) + doc.font("Helvetica").fontSize(9).heightOfString(indicadores) + doc.heightOfString(nota) + 24;
			if (doc.y + alto > doc.page.height - 40) doc.addPage();
			doc.font("Helvetica-Bold").fontSize(10).fillColor("#302047").text(encabezado);
			doc.font("Helvetica").fontSize(9);
			if (indicadores) doc.moveDown(.25).fillColor("#222222").text(indicadores);
			if (nota) doc.moveDown(.25).fillColor("#555555").text(nota);
			doc.moveDown(1);
		}
		doc.end();
	});
}
function generarXLS(observaciones) {
	const rows = observaciones.map((obs) => ({
		Fecha: obs.fecha,
		Alumno: obs.alumnoNombre,
		Curso: obs.cursoNombre,
		Origen: origenObservacion(obs),
		"Tarea completa": siNo(obs.tareaCompleta),
		Participación: puntaje(obs.participacion),
		"Trabajo áulico": puntaje(obs.trabajoAulico),
		Conducta: conducta(obs.actitud),
		"Celular (advertencias)": obs.celular ?? "—",
		"Llegada tarde": siNo(obs.llegadaTarde),
		"Nota interna": obs.observacionTexto ?? ""
	}));
	const ws = XLSX.utils.json_to_sheet(rows);
	ws["!cols"] = [
		12,
		30,
		25,
		22,
		17,
		16,
		16,
		20,
		24,
		15,
		50
	].map((wch) => ({ wch }));
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, "Observaciones");
	return XLSX.write(wb, {
		bookType: "xlsx",
		type: "buffer"
	});
}
//#endregion
//#region src/routes/api/export/+server.ts
var GET = async ({ url, locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	if (!locals.usuario) return json({ error: "No autorizado" }, { status: 401 });
	const formato = url.searchParams.get("formato") ?? "pdf";
	if (formato !== "pdf" && formato !== "xls") return json({ error: "Para compartir por WhatsApp o correo, prepará un informe individual en Historial." }, { status: 400 });
	const { observaciones } = await obtenerHistorialFiltrado({
		usuarioId: locals.usuario.usuarioId,
		alumno: url.searchParams.get("alumno")?.trim() || void 0,
		curso: url.searchParams.get("curso")?.trim() || void 0,
		limit: 500
	});
	if (!observaciones.length) return json({ error: "No hay observaciones para exportar con los filtros seleccionados." }, { status: 404 });
	const pdf = formato === "pdf";
	const buffer = pdf ? await generarPDF(observaciones, "Observaciones de clase · Uso interno") : generarXLS(observaciones);
	return new Response(new Uint8Array(buffer), { headers: {
		"Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		"Content-Disposition": "attachment; filename=\"observaciones-internas." + (pdf ? "pdf" : "xlsx") + "\""
	} });
};

export { GET };
//# sourceMappingURL=_server.ts-CHgnckVU.js.map
