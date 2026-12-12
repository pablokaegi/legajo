// Los mensajes se preparan solo con datos estructurados que el profesional
// seleccionó y una síntesis escrita para la familia. No se serializa la ficha.
export type Clase = {
  fecha: string;
  alumnoNombre: string;
  cursoNombre: string;
  actitud: number | null;
  participacion: number | null;
  tareaCompleta: boolean | null;
  trabajoAulico?: number | null;
  celular?: number | null;
  llegadaTarde?: boolean | null;
};

export type CampoClase = 'actitud' | 'participacion' | 'tareaCompleta' | 'trabajoAulico' | 'celular' | 'llegadaTarde';

export function origenObservacion(obs: { claseId?: number | null }): string {
  return obs.claseId == null ? 'Observación puntual' : 'Planilla de clase';
}

export function indicadoresClase(clase: Pick<Clase, CampoClase>): { campo: CampoClase; texto: string }[] {
  const indicadores: { campo: CampoClase; texto: string }[] = [];
  if (clase.tareaCompleta != null) indicadores.push({
    campo: 'tareaCompleta', texto: clase.tareaCompleta ? 'Tarea completa.' : 'Tarea pendiente de completar.'
  });
  if (clase.participacion != null) indicadores.push({ campo: 'participacion', texto: 'Participación · ' + clase.participacion + '/5' });
  if (clase.trabajoAulico != null) indicadores.push({ campo: 'trabajoAulico', texto: 'Trabajo áulico · ' + clase.trabajoAulico + '/5' });
  if (clase.actitud != null) indicadores.push({ campo: 'actitud', texto: 'Conducta · ' + clase.actitud + '/5' });
  if (clase.celular != null) indicadores.push({
    campo: 'celular', texto: 'Uso del celular · ' + clase.celular + (clase.celular === 1 ? ' advertencia' : ' advertencias')
  });
  if (clase.llegadaTarde != null) indicadores.push({ campo: 'llegadaTarde', texto: 'Llegada tarde · ' + (clase.llegadaTarde ? 'Sí' : 'No') });
  return indicadores;
}

export function fechaFamilia(fecha: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha.split('-').reverse().join('/') : 'Fecha por confirmar';
}

export function mensajeClase(clase: Clase, campos: CampoClase[], mensaje: string): string {
  const detalles = indicadoresClase(clase).filter(i => campos.includes(i.campo)).map(i => i.texto);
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
