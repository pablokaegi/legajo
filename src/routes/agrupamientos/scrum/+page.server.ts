import { error } from '@sveltejs/kit';
import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { agrupamientoSesiones as s, scrumEquipos as e } from '$lib/server/db/schema.js';
import { exigirStaff } from '$lib/server/agrupamientos/acceso.js';
import { puedeEvaluarConRoles,rolesDe } from '$lib/server/services/authz.js';
import { listarCursos } from '$lib/server/services/cursos.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import type { PageServerLoad } from './$types';

export const load:PageServerLoad=async({locals,url})=>{
  const uid=await exigirStaff(locals.usuario);
  const roles=await rolesDe(uid);
  if (!roles.some(r=>r.rol==='admin'||r.rol==='docente')) error(403,'El tablero es para el docente a cargo.');
  const materias=(await listarCursos().catch(()=>error(503,'No se pudieron verificar las materias en Moodle.')))
    .filter(c=>puedeEvaluarConRoles(roles,c.id))
    .map(c=>({id:c.id,nombre:c.displayname||c.fullname}));
  const curso=Number(url.searchParams.get('curso'));
  if (url.searchParams.get('curso')&&!materias.some(m=>m.id===curso)) error(403,'Elegí una materia a tu cargo.');
  const ids=curso ? [curso] : materias.map(m=>m.id);
  const hoy=hoyDeClase();
  const trabajos=ids.length ? await db.select({id:s.id,titulo:s.titulo,curso:s.cursoMoodleId,
    fecha:sql<string>`date_format(${s.fecha}, '%Y-%m-%d')`,hasta:s.hasta,grupoId:s.grupoId,finalizado:s.finalizado})
    .from(s).where(and(eq(s.tipo,'trabajo'),eq(s.estado,'cerrada'),isNotNull(s.grupoId),
      inArray(s.cursoMoodleId,ids),roles.some(r=>r.rol==='admin')?undefined:eq(s.createdBy,uid)))
    .orderBy(desc(s.fecha),desc(s.id)) : [];
  const grupos=trabajos.flatMap(t=>t.grupoId?[t.grupoId]:[]);
  const enCurso=grupos.length ? await db.select({id:e.grupoId,n:sql<number>`count(*)`})
    .from(e).where(inArray(e.grupoId,grupos)).groupBy(e.grupoId) : [];
  const cantidad=new Map(enCurso.map(r=>[r.id,Number(r.n)]));
  return {curso,materias,trabajos:trabajos.map(t=>({
    id:t.id,titulo:t.titulo,materia:materias.find(m=>m.id===t.curso)?.nombre,
    inicio:t.fecha,fin:t.hasta,comenzaron:cantidad.get(t.grupoId!)??0,
    estado:t.finalizado||!t.hasta||t.hasta<hoy?'Finalizado':hoy<t.fecha?'Programado':'Vigente'
  })).sort((a,b)=>Number(b.estado==='Vigente')-Number(a.estado==='Vigente'))};
};
