const calendario = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit'
});

export const hoyDeClase = (ahora = new Date()) => calendario.format(ahora);

export function fechaDeClaseValida(fecha: string, ahora = new Date()): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(fecha) || fecha > hoyDeClase(ahora)) return false;
  const dia = new Date(fecha + 'T12:00:00Z');
  return Number.isFinite(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha;
}
