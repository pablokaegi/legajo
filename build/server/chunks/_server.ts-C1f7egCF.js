import { o as obtenerHistorialFiltrado } from './observaciones-16Acxur3.js';
import { json } from '@sveltejs/kit';
import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
import './db-BXRCDKqj.js';
import './chunk-BBx_TEkp.js';
import './shared-server-9-2j12mp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './authz-4BoVVYTN.js';
import 'drizzle-orm';
import './cursos-Cl1U5tVE.js';
import './rest-qugARKMk.js';
import 'zod';

//#region src/lib/server/services/export.ts
var ACTITUD_LABELS = [
	"",
	"Muy bajo",
	"Bajo",
	"Regular",
	"Bueno",
	"Excelente"
];
var puntaje = (valor) => valor == null ? "—" : valor + "/5";
var actitud = (valor) => valor == null ? "Sin observar" : puntaje(valor) + " (" + (ACTITUD_LABELS[valor] ?? "") + ")";
var tarea = (valor) => valor == null ? "—" : valor ? "Sí" : "No";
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
		const colX = [
			40,
			140,
			310,
			380,
			430,
			490
		];
		const headers = [
			"Fecha",
			"Alumno",
			"Curso",
			"Actitud",
			"Tarea",
			"Part."
		];
		doc.fontSize(8).font("Helvetica-Bold");
		headers.forEach((h, i) => doc.text(h, colX[i], doc.y));
		const tableTop = doc.y - 14;
		doc.moveTo(40, tableTop + 12).lineTo(570, tableTop + 12).stroke();
		let y = tableTop + 18;
		doc.font("Helvetica");
		for (const obs of observaciones) {
			if (y > 750) {
				doc.addPage();
				y = 40;
			}
			doc.fontSize(8).fillColor("#000000");
			doc.text(obs.fecha, colX[0], y, { width: 95 });
			doc.text(obs.alumnoNombre, colX[1], y, { width: 165 });
			doc.text(obs.cursoNombre, colX[2], y, { width: 65 });
			doc.text(puntaje(obs.actitud), colX[3], y, { width: 45 });
			doc.text(tarea(obs.tareaCompleta), colX[4], y, { width: 55 });
			doc.text(puntaje(obs.participacion), colX[5], y, { width: 45 });
			y += 14;
			if (obs.observacionTexto) {
				doc.fontSize(7).fillColor("#555555");
				doc.text(`"${obs.observacionTexto}"`, colX[0], y, { width: 500 });
				doc.fillColor("#000000");
				y += 14;
			}
			y += 4;
		}
		doc.fontSize(7).fillColor("#999999");
		doc.text("Legajo — Sistema de observaciones docentes", 40, 780, { align: "center" });
		doc.end();
	});
}
function generarXLS(observaciones) {
	const rows = observaciones.map((obs) => ({
		Fecha: obs.fecha,
		Alumno: obs.alumnoNombre,
		Curso: obs.cursoNombre,
		Actitud: actitud(obs.actitud),
		"Tarea completa": tarea(obs.tareaCompleta),
		Participacion: puntaje(obs.participacion),
		Observacion: obs.observacionTexto ?? ""
	}));
	const ws = XLSX.utils.json_to_sheet(rows);
	ws["!cols"] = [
		{ wch: 12 },
		{ wch: 30 },
		{ wch: 25 },
		{ wch: 18 },
		{ wch: 15 },
		{ wch: 15 },
		{ wch: 50 }
	];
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
//# sourceMappingURL=_server.ts-C1f7egCF.js.map
