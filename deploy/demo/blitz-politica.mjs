import fs from 'node:fs';

// Destinos no secretos de Alere. Confirmar el origen previsto de Blitz antes de publicar.
// La misma lista queda incorporada en el servidor web y en el inicializador.
export const destinosBlitz = Object.freeze({
  sitio: 'https://legajo.alere.prod.page',
  campus: 'https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud',
  hostDB: 'db-legajo-demo',
  base: 'legajo_demo',
  usuarioDB: 'legajo_demo'
});

/** La marca de sólo lectura en la imagen conserva el control al cambiar el comando o las variables.
 * @param {Record<string, string | undefined>} entorno
 */
export function requiereBlitz(entorno) {
  return fs.existsSync('/etc/alere-demo-blitz') || entorno.LEGAJO_DEMO_PROVEEDOR === 'blitz-uppcoder';
}

/** @param {string | undefined} texto */
function origenPublico(texto) {
  if (!texto) return null;
  const url = URL.parse(texto);
  if (!url || url.protocol !== 'https:' || url.port ||
      (texto !== url.origin && texto !== url.origin + '/')) return null;
  const host = url.hostname;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) ||
      /(?:^|\.)(?:pds\.edu\.ar|localhost|local|internal|arpa|invalid|test|example)$/.test(host)) return null;
  return url.origin;
}

/**
 * @param {Record<string, string | undefined>} entorno
 * @param {{sitio:string, campus:string, hostDB:string, base:string, usuarioDB:string}} destinos
 */
export function comprobarBlitz(entorno, destinos = destinosBlitz) {
  if (entorno.LEGAJO_DEMO_ALOJADA !== '1' || entorno.LEGAJO_DEMO_PROVEEDOR !== 'blitz-uppcoder')
    throw new Error('Blitz requiere el modo de demostración alojada de Alere.');
  const sitio = origenPublico(destinos.sitio);
  const campus = origenPublico(destinos.campus);
  if (!sitio || !campus || sitio === campus || !new URL(sitio).hostname.endsWith('.prod.page') ||
      origenPublico(entorno.ORIGIN) !== sitio ||
      ['DEMO_MOODLE_ORIGIN', 'MOODLE_URL', 'MOODLE_AULA_URL'].some(k => origenPublico(entorno[k]) !== campus))
    throw new Error('Los orígenes de Legajo y Moodle deben coincidir con los aprobados para esta demo.');

  const cadena = entorno.DATABASE_URL ?? '';
  const db = URL.parse(cadena);
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(destinos.hostDB) ||
      ['db', 'localhost'].includes(destinos.hostDB) ||
      !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(destinos.usuarioDB) ||
      !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(destinos.base) ||
      /^(?:mysql|information_schema|performance_schema|sys|roodjhvw_.*)$/i.test(destinos.base) ||
      !db || db.protocol !== 'mysql:' || db.hostname !== destinos.hostDB || db.port !== '3306' ||
      db.username !== destinos.usuarioDB || !db.password || db.pathname !== '/' + destinos.base ||
      /[?#\s\\]/.test(cadena) || cadena !== db.href)
    throw new Error('La conexión debe apuntar a la base privada y al usuario asignados a esta demo en Blitz.');
  return destinos.base;
}
