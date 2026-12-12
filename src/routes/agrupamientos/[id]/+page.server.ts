import { error, fail, redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { and, eq, desc } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { agrupamientoGrupos as g } from '$lib/server/db/schema.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import { cambiarPases, listarVotos, puedeGestionarSesion } from '$lib/server/services/agrupamientos.js';
import { esAdmin, puedeVerEvidenciasDeGabinete } from '$lib/server/services/authz.js';
import { listarAlumnosDeCurso, listarCursos } from '$lib/server/services/cursos.js';
import { divisionDe, mismaMatricula, gestionaBancos } from '$lib/server/agrupamientos/divisiones.js';
import { padronActivo, votacionAbierta } from '$lib/server/agrupamientos/muestra.js';
import { gruposActuales } from '$lib/server/agrupamientos/periodo.js';
import { distribuir } from '$lib/server/agrupamientos/distribuir.js';
import { cerrar, finalizar, Aviso } from '$lib/server/agrupamientos/cierre.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import type { AgrupamientoSesion } from '$lib/server/db/schema.js';
import type { PageServerLoad, Actions } from './$types';

async function participantes(s:AgrupamientoSesion) {
  const [cursos,alumnos]=await Promise.all([listarCursos(),listarAlumnosDeCurso(s.cursoMoodleId)])
    .catch(()=>error(503,'No se pudo confirmar la matrícula en Moodle. Volvé a intentar.'));
  if (!cursos.some(c=>c.id===s.cursoMoodleId)) error(404,'Curso no disponible.');
  const activos=padronActivo(s,alumnos);
  return {activos,altas:alumnos.length-activos.length};
}

export const load:PageServerLoad=async({locals,params,depends})=>{
  depends('app:agrupamiento');
  const {sesion:s,usuarioId:uid}=await exigirSesion(locals.usuario,params.id,'ver');
  const [{activos,altas},gestion,reservado,admin,votos,guardados]=await Promise.all([
    participantes(s),puedeGestionarSesion(uid,s),puedeVerEvidenciasDeGabinete(uid,s.cursoMoodleId),esAdmin(uid),
    listarVotos(s.id),db.select({id:g.id,nombre:g.nombre,datos:g.gruposJson}).from(g)
      .where(and(eq(g.sesionId,s.id),s.grupoId?eq(g.id,s.grupoId):undefined)).orderBy(desc(g.id))
  ]);
  const hoy=hoyDeClase();
  const emitidos=activos.filter(a=>votos.some(v=>v.votanteMoodleId===a.id)).length;
  const previa=s.tipo==='legado' && s.estado==='cerrada' && !!emitidos && !s.grupoId;
  const resultado=guardados.map(f=>({id:f.id,nombre:f.nombre,grupos:gruposActuales(f.datos,activos)}));
  if (previa) resultado.unshift({id:0,nombre:'Propuesta con la votación guardada',
    grupos:distribuir(activos,votos,{tipo:'bancos',criterio:'afinidad',tamano:2})});
  const d=s.tipo==='legado'?await divisionDe(s.cursoMoodleId):null;
  return {
    sesion:{id:s.id,titulo:s.titulo,tipo:s.tipo,cursoNombre:s.cursoNombre,cursoId:s.cursoMoodleId,
      fecha:s.fecha,hasta:s.hasta,estado:s.estado,criterio:s.criterio,tamano:s.tamano,grupoId:s.grupoId,finalizado:s.finalizado},
    hoy,gestion,reservado,admin,simular:admin && env.LEGAJO_DEMO_ALOJADA==='1' && s.tipo!=='legado',
    habilitada:votacionAbierta(s),conEnlaces:gestion && !!s.votoToken,emitidos,total:activos.length,
    resultado,altas,division:d?.nombre??null
  };
};

export const actions:Actions={
  pases:async({locals,params,request})=>{
    const {sesion:s}=await exigirSesion(locals.usuario,params.id,'gestionar');
    const habilitar=(await request.formData()).get('habilitar')==='si';
    if (!votacionAbierta(s) || !await cambiarPases(s.id,habilitar)) return fail(409,{error:'La votación ya terminó.'});
    if (habilitar) redirect(303,'/agrupamientos/'+s.id+'/votar?enlaces=1#enlaces');
    return {ok:'Se desactivaron los enlaces anteriores.'};
  },
  cerrar:async({locals,params,request})=>{
    const {sesion:s,usuarioId:uid}=await exigirSesion(locals.usuario,params.id,'gestionar');
    const f=await request.formData();
    const simular=f.get('simular')==='si';
    if (simular && (env.LEGAJO_DEMO_ALOJADA!=='1'||!(await esAdmin(uid))||s.tipo==='legado'||!votacionAbierta(s)))
      return fail(403,{error:'Esta acción es solo para la demo.'});
    const {activos}=await participantes(s);
    const d=s.tipo==='legado'?await divisionDe(s.cursoMoodleId):null;
    if (s.tipo==='legado' && (!d || !await gestionaBancos(uid,d) ||
      !await mismaMatricula([d.cursoBaseId,s.cursoMoodleId]).catch(()=>false)))
      return fail(403,{error:'Verificá la matrícula de la división y tus permisos.'});
    try {
      await cerrar(s.id,activos,{simular,parcial:f.get('parcial')==='si',division:d??undefined,hasta:String(f.get('hasta')??'')});
    } catch(e) {if (e instanceof Aviso) return fail(400,{error:e.message}); throw e;}
    redirect(303,'/agrupamientos/'+s.id);
  },
  finalizar:async({locals,params,request})=>{
    const {sesion:s}=await exigirSesion(locals.usuario,params.id,'gestionar');
    const f=await request.formData();
    if (f.get('confirmar')!=='si') return fail(400,{error:'Confirmá antes de continuar.'});
    try { await finalizar(s.id,f.get('conResultado')==='si'); }
    catch(e){if (e instanceof Aviso) return fail(409,{error:e.message}); throw e;}
    redirect(303,'/agrupamientos/'+s.id);
  }
};
