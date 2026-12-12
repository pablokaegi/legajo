const calendario = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit'
});

// Los campos DATE representan el día escolar, independientemente del huso del servidor.
export function hoyCordoba(instante = new Date()) {
  return calendario.format(instante);
}
