export function intervalo(mes: string, hoy: string) {
  if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(mes) || mes > hoy.slice(0, 7)) return null;
  const finMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).toISOString().slice(0, 10);
  return { inicio: mes + '-01', fin: finMes < hoy ? finMes : hoy };
}

export type RegistroAsistencia = { fecha: string; tipo: string; estado: string; visibilidad: string };
export function paraFamilia(registros: RegistroAsistencia[]) {
  const publicos = registros.filter(r => r.estado === 'confirmada' && r.visibilidad === 'publica');
  const fechas = (tipo: string) => Array.from(new Set(publicos.filter(r => r.tipo === tipo).map(r => r.fecha))).sort();
  return { ausente: fechas('ausente'), retraso: fechas('retraso'), anticipada: fechas('salida_anticipada') };
}

export const dia = (fecha: string) => fecha.split('-').reverse().join('/');

export type ResumenFamiliar = {
  curso: string; inicio: string; fin: string; asistencia: ReturnType<typeof paraFamilia>;
  amonestaciones: number; reincorporaciones: string[];
};
export function mensajeFamiliar(datos: ResumenFamiliar, incluir: {
  asistencia: boolean; convivencia: boolean; reincorporacion: boolean; entrevista: boolean
}) {
  const lineas: string[] = [];
  if (incluir.asistencia) {
    const a = datos.asistencia;
    const detalle = (nombre: string, dias: string[]) => nombre + ' · ' + dias.length +
      (dias.length ? ' (' + dias.map(dia).join(', ') + ')' : '');
    lineas.push('Asistencia · Días con incidencias confirmadas para comunicar',
      detalle('Ausencias', a.ausente), detalle('Llegadas tarde', a.retraso), detalle('Salidas anticipadas', a.anticipada),
      'Un cero indica que no hay registros confirmados para comunicar de ese tipo.');
  }
  if (incluir.convivencia && datos.amonestaciones) lineas.push(
    'Amonestaciones registradas en el período · ' + datos.amonestaciones + '. Solicitamos que se comuniquen con Preceptoría para revisar el libro y acordar los próximos pasos.');
  if (incluir.reincorporacion && datos.reincorporaciones.length) lineas.push(
    'Reincorporaciones autorizadas por Dirección · ' + datos.reincorporaciones.map(dia).join(', '));
  if (incluir.entrevista) lineas.push('Les proponemos coordinar una entrevista individual para revisar el acta y acordar el seguimiento.');
  if (!lineas.length) return '';
  return ['Preceptoría · ' + datos.curso, 'Del ' + dia(datos.inicio) + ' al ' + dia(datos.fin), '', ...lineas,
    '', 'Para consultas o correcciones, comuníquense con Preceptoría por el canal institucional.'].join('\n');
}
