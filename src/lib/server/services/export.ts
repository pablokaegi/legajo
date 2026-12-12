import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
import { indicadoresClase, origenObservacion } from '../../informes/familia.js';
import type { Observacion } from '../db/schema.js';

const CONDUCTA_LABELS = ['', 'Muy bajo', 'Bajo', 'Regular', 'Bueno', 'Excelente'];
const puntaje = (valor: number | null) => valor == null ? '—' : valor + '/5';
const conducta = (valor: number | null) => valor == null
  ? 'Sin observar' : puntaje(valor) + ' (' + (CONDUCTA_LABELS[valor] ?? '') + ')';
const siNo = (valor: boolean | null) => valor == null ? '—' : valor ? 'Sí' : 'No';

export function generarPDF(observaciones: Observacion[], titulo: string): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).font('Helvetica-Bold').text(titulo, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(9).font('Helvetica').text(`Generado: ${new Date().toLocaleDateString('es-AR')} — ${observaciones.length} registro/s`);
    doc.moveDown(1);

    // Una ficha por registro. La altura depende de los campos activados,
    // el largo de los nombres y la nota interna (hasta 500 caracteres).
    for (const obs of observaciones) {
      const encabezado = [obs.fecha, obs.alumnoNombre, obs.cursoNombre, origenObservacion(obs)].join(' · ');
      const indicadores = indicadoresClase(obs).map(i => i.texto).join('   /   ');
      const nota = obs.observacionTexto ? 'Nota interna · ' + obs.observacionTexto : '';
      const alto = doc.font('Helvetica-Bold').fontSize(10).heightOfString(encabezado)
        + doc.font('Helvetica').fontSize(9).heightOfString(indicadores)
        + doc.heightOfString(nota) + 24;
      if (doc.y + alto > doc.page.height - 40) doc.addPage();
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#302047').text(encabezado);
      doc.font('Helvetica').fontSize(9);
      if (indicadores) doc.moveDown(0.25).fillColor('#222222').text(indicadores);
      if (nota) doc.moveDown(0.25).fillColor('#555555').text(nota);
      doc.moveDown(1);
    }
    doc.end();
  });
}

export function generarXLS(observaciones: Observacion[]): Buffer {
  const rows = observaciones.map(obs => ({
    Fecha: obs.fecha,
    Alumno: obs.alumnoNombre,
    Curso: obs.cursoNombre,
    Origen: origenObservacion(obs),
    'Tarea completa': siNo(obs.tareaCompleta),
    Participación: puntaje(obs.participacion),
    'Trabajo áulico': puntaje(obs.trabajoAulico),
    Conducta: conducta(obs.actitud),
    'Celular (advertencias)': obs.celular ?? '—',
    'Llegada tarde': siNo(obs.llegadaTarde),
    'Nota interna': obs.observacionTexto ?? ''
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [12, 30, 25, 22, 17, 16, 16, 20, 24, 15, 50].map(wch => ({ wch }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Observaciones');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' }) as Buffer;
}
