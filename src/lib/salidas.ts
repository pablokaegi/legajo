// Reglas comunes a la vista del preceptor y la entrega individual de una familia.
export function identificador(valor: unknown) {
  if (typeof valor !== 'string' || !/^[1-9]\d{0,9}$/.test(valor)) return null;
  const id = Number(valor);
  return id <= 2_147_483_647 ? id : null;
}

export function puedeAbrirSalida(alcance: number[] | null, cursoId: number | null) {
  return alcance === null || (cursoId !== null && alcance.includes(cursoId));
}

export function fechaSalida(valor: Date | string) {
  return valor instanceof Date ? valor.toISOString().slice(0, 10) : valor.slice(0, 10);
}

export function admiteEntregas(
  salida: { cursoMoodleId: number | null; fecha: Date | string; estado: string }, hoy: string
) {
  return !!salida.cursoMoodleId && salida.estado === 'aprobado' && fechaSalida(salida.fecha) >= hoy;
}

export function cambioPermitido(desde: string, hacia: string) {
  return (desde === 'borrador' && ['aprobado', 'cancelado'].includes(hacia)) ||
    (desde === 'aprobado' && ['realizado', 'cancelado'].includes(hacia));
}

export function tokenValido(valor: unknown): valor is string {
  return typeof valor === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(valor);
}

export function avisoSalida(origen: string, token: string) {
  if (!tokenValido(token)) return '';
  const url = new URL('/autorizar/entrega', origen);
  url.hash = token;
  return 'La escuela solicita la autorización firmada para una salida educativa. Este enlace es personal y acepta una única entrega. No lo reenvíes.\n' + url.href;
}
