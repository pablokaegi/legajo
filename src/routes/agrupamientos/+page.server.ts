import { listarSesiones } from '$lib/server/services/agrupamientos.js';
import { alcancesAgrupamientos, rolesDe } from '$lib/server/services/authz.js';
import { exigirStaff } from '$lib/server/agrupamientos/acceso.js';
import { divisiones, gestionaBancos } from '$lib/server/agrupamientos/divisiones.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  const usuarioId = await exigirStaff(locals.usuario);
  const [alcances,roles,divs]=await Promise.all([alcancesAgrupamientos(usuarioId),rolesDe(usuarioId),divisiones()]);
  const gestiona=await Promise.all(divs.map(d=>gestionaBancos(usuarioId,d)));
  const ids=divs.filter((_,i)=>gestiona[i]).map(d=>d.id);
  const lista=(await listarSesiones({usuarioId,...alcances,divisiones:ids}))
    .map(({ id, titulo, cursoNombre, estado, fecha, cantidadVotos,tipo,hasta,criterio,grupoId,finalizado }) => ({
      id,titulo,cursoNombre,estado,fecha,cantidadVotos,tipo,hasta,criterio,grupoId,finalizado
    }));
  return {lista,tipo:url.searchParams.get('tipo')??'',hoy:hoyDeClase(),
    bancos:ids.length>0 || roles.some(r=>['admin','preceptor','docente','directivo'].includes(r.rol)),
    trabajo:roles.some(r=>['admin','docente'].includes(r.rol))};
};
