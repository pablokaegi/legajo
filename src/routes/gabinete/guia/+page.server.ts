import { exigirGabinete } from '$lib/server/gabinete/acceso.js';
import { DIAS_REVISION } from '$lib/server/gabinete/guia.js';
import { elegirRuta } from '$lib/gabinete/rutas.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  await exigirGabinete(locals.usuario);
  setHeaders({ 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' });
  return { dias: DIAS_REVISION, inicio: elegirRuta(url.searchParams.get('estrategia')).id };
};
