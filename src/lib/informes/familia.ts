// Los mensajes se preparan solo con datos estructurados que el profesional
// seleccionó y una síntesis escrita para la familia. No se serializa la ficha.
export type Clase = {
  fecha: string;
  alumnoNombre: string;
  cursoNombre: string;
  actitud: number | null;
  participacion: number | null;
  tareaCompleta: boolean | null;
};

export type CampoClase = 'actitud' | 'participacion' | 'tareaCompleta';

export function fechaFamilia(fecha: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha.split('-').reverse().join('/') : 'Fecha por confirmar';
}

export function mensajeClase(clase: Clase, campos: CampoClase[], mensaje: string): string {
  const detalles: string[] = [];
  if (campos.includes('tareaCompleta') && clase.tareaCompleta != null) {
    detalles.push(clase.tareaCompleta ? 'Tarea completa.' : 'Tarea pendiente de completar.');
  }
  if (campos.includes('participacion') && clase.participacion != null) {
    detalles.push('Participación · ' + clase.participacion + '/5');
  }
  if (campos.includes('actitud') && clase.actitud != null) {
    detalles.push('Actitud · ' + clase.actitud + '/5');
  }
  if (mensaje.trim()) detalles.push(mensaje.trim());
  if (!detalles.length) return '';
  return [
    'Informe de clase · ' + fechaFamilia(clase.fecha),
    clase.alumnoNombre + ' · ' + clase.cursoNombre,
    '', ...detalles
  ].join('\n');
}

type Registro = {
  fecha: string;
  descripcion: string;
  acuerdos: string | null;
  visibleFamilia: boolean;
};

export type RegistroFamiliar = Pick<Registro, 'fecha' | 'descripcion' | 'acuerdos'>;

// Se aplica en el servidor. Una categoría que requiere protección impide
// preparar un informe por mensajería, aun si ya había registros compartibles.
export function paraFamilia(registros: Registro[], proteccion: boolean): RegistroFamiliar[] {
  if (proteccion) return [];
  return registros.filter(r => r.visibleFamilia === true).map(r => ({
    fecha: r.fecha, descripcion: r.descripcion, acuerdos: r.acuerdos
  }));
}

export function mensajeAcompanamiento(
  alumnoNombre: string, registros: RegistroFamiliar[], mensaje: string
): string {
  const bloques = registros.map(r => [
    fechaFamilia(r.fecha), r.descripcion.trim(),
    ...(r.acuerdos?.trim() ? ['Acuerdos · ' + r.acuerdos.trim()] : [])
  ].join('\n'));
  if (mensaje.trim()) bloques.push(mensaje.trim());
  if (!bloques.length) return '';
  return ['Informe de acompañamiento · ' + alumnoNombre, ...bloques].join('\n\n');
}
