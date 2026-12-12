import { error, fail } from '@sveltejs/kit';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { agrupamientoSesiones as s, agrupamientoGrupos as g, scrumEquipos as e } from '$lib/server/db/schema.js';
import { exigirSesion } from '$lib/server/agrupamientos/acceso.js';
import { leerGrupos } from '$lib/server/agrupamientos/seguimiento.js';
import { padronActivo } from '$lib/server/agrupamientos/muestra.js';
import { listarAlumnosDeCurso, listarCursos } from '$lib/server/services/cursos.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import { aplicar, leerEquipo, nuevoEquipo, ErrorScrum, type EquipoScrum } from '$lib/aula/scrum.js';
import { miembrosVigentes, identificar, resumen, permisos } from '$lib/aula/cursoScrum.js';
import { prepararInicio } from '$lib/aula/arranqueScrum.js';
import type { RequestEvent, PageServerLoad, Actions } from './$types';

async function acceso({locals,params}:Pick<RequestEvent,'locals'|'params'>) {
  const {sesion,usuarioId}=await exigirSesion(locals.usuario,params.id,'gestionar');
  const {grupoId,cursoMoodleId:curso,id,hasta}=sesion;
  if (sesion.tipo!=='trabajo'||sesion.estado!=='cerrada'||!grupoId||!hasta)
    error(404,'Primero formá y confirmá los equipos de un trabajo por materia.');
  const [[grupo],padron]=await Promise.all([
    db.select({json:g.gruposJson}).from(g).where(and(eq(g.id,grupoId),eq(g.sesionId,id))),
    Promise.all([listarCursos(true),listarAlumnosDeCurso(curso)])
      .catch(()=>error(503,'No pudimos verificar la matrícula de Moodle. Volvé a intentar.'))
  ]);
  const [materias,estudiantes]=padron;
  if (!materias.some(m=>m.id===curso)) error(403,'Materia no disponible.');
  const originales=grupo && leerGrupos(grupo.json);
  if (!originales) error(409,'Revisá la distribución guardada del trabajo.');
  const integrantes=miembrosVigentes(originales,padronActivo(sesion,estudiantes));
  const periodo={desde:sesion.fecha,hasta,finalizado:sesion.finalizado};
  return {sesion,usuarioId,grupoId,curso,integrantes,periodo,original:grupo.json};
}

export const load:PageServerLoad=async(event)=>{
  const {sesion,grupoId,curso,integrantes,periodo}=await acceso(event);
  const hoy=hoyDeClase();
  const filas=await db.select({numero:e.equipo,revision:e.revision,json:e.contenido})
    .from(e).where(eq(e.grupoId,grupoId));
  const numero=Number(event.url.searchParams.get('equipo')??integrantes.find(a=>a.alumnos.length)?.numero??1);
  if(!Number.isSafeInteger(numero)||!integrantes[numero-1]) error(404,'Equipo no encontrado.');
  const consulta=event.url.searchParams.get('vista');
  const registros=new Map(filas.map(f=>[f.numero,f]));
  const activos=integrantes.map(f=>{
    const guardado=registros.get(f.numero);
    try {
      return {...f,revision:guardado?.revision??0,
        tablero:guardado && f.alumnos.length ? leerEquipo(guardado.json) : nuevoEquipo(f.numero)};
    } catch {error(409,'No se pudo verificar el historial del equipo '+f.numero+'. Se conserva la versión guardada.');}
  });
  const actual=activos[numero-1];
  return {
    trabajo:{id:sesion.id,titulo:sesion.titulo,materia:sesion.cursoNombre,curso,grupoId},
    hoy, periodo, seleccion:numero, consulta,
    equipos:activos.map(({numero,alumnos,tablero})=>({numero,alumnos,...resumen(tablero,hoy)})),
    equipo:actual.tablero, revision:actual.revision,
    disponibles:permisos(periodo,actual.tablero.sprints.at(-1),hoy,actual.alumnos),
    conjunto:!filas.length && integrantes.length>1 && integrantes.every(f=>f.alumnos.length>0)
  };
};

class Conflicto extends ErrorScrum {}
const cambio='Hay cambios más recientes. Recargá la página antes de guardar.';

function columnas(equipo:EquipoScrum,usuarioId:number) {
  const sprint=equipo.sprints.at(-1);
  const publicado=sprint && !sprint.cierre?sprint:null;
  return {contenido:JSON.stringify(equipo),nombre:equipo.nombre,actualizadoPor:usuarioId,actualizado:new Date(),
    lider:publicado?.lider??null,referente:publicado?.referente??null,desde:publicado?.desde??null,hasta:publicado?.hasta??null};
}

export const actions:Actions={
  guardar:async(event)=>{
    const {sesion,usuarioId,grupoId,integrantes,periodo,original}=await acceso(event);
    const fd=await event.request.formData();
    try {
      const {equipo,revision,todos}=identificar(fd,grupoId,integrantes.length);
      await db.transaction(async tx=>{
        // El mismo cerrojo que usa el cierre de distribución protege la escritura en lote.
        const [trabajo]=await tx.select({tipo:s.tipo,estado:s.estado,grupo:s.grupoId,finalizado:s.finalizado,
          inicio:sql<string>`date_format(${s.fecha}, '%Y-%m-%d')`,hasta:s.hasta,padron:s.padronJson})
          .from(s).where(and(eq(s.id,sesion.id),eq(s.createdBy,sesion.createdBy),eq(s.cursoMoodleId,sesion.cursoMoodleId))).for('update');
        if (!trabajo || trabajo.grupo!==grupoId || trabajo.tipo!=='trabajo' || trabajo.estado!=='cerrada'
          || trabajo.padron!==sesion.padronJson || trabajo.inicio!==periodo.desde || trabajo.hasta!==periodo.hasta
          || trabajo.finalizado!==periodo.finalizado) throw new Conflicto(cambio);
        if (trabajo.finalizado && fd.get('operacion')!=='cerrar')
          throw new ErrorScrum('El trabajo terminó. Solo se puede registrar la revisión de un sprint abierto.');
        const [distribucion]=await tx.select({json:g.gruposJson}).from(g)
          .where(and(eq(g.id,grupoId),eq(g.sesionId,sesion.id))).for('update');
        if (distribucion?.json!==original) throw new Conflicto(cambio);
        const filas=await tx.select({equipo:e.equipo,revision:e.revision,json:e.contenido}).from(e)
          .where(and(eq(e.grupoId,grupoId),todos?undefined:eq(e.equipo,equipo))).for('update');
        if ((todos && filas.length) || (filas[0]?.revision??0)!==revision) throw new Conflicto(cambio);
        const hoy=hoyDeClase();
        const destinos=todos?integrantes:[integrantes[equipo-1]];
        for (const t of destinos) {
          const ids=t.alumnos.map(a=>a.id);
          const actual=filas[0]?leerEquipo(filas[0].json):nuevoEquipo(t.numero);
          const modificado=fd.get('operacion')==='iniciar'
            ? prepararInicio(fd,t.numero,ids,t.numero===equipo,hoy,periodo,actual)
            : aplicar(actual,fd,ids,hoy,periodo);
          const datos=columnas(modificado,usuarioId);
          if (!filas.length) {
            await tx.insert(e).values({grupoId,equipo:t.numero,revision:1,...datos});
          } else {
            const [r]=await tx.update(e).set({...datos,revision:revision+1})
              .where(and(eq(e.grupoId,grupoId),eq(e.equipo,t.numero),eq(e.revision,revision)));
            if (r.affectedRows!==1) throw new Conflicto(cambio);
          }
        }
      });
      const mensajes:Record<string,string>={
        iniciar:todos?'Sprint creado para los '+integrantes.length+' equipos.':'Sprint creado para el equipo.',
        roles:'Roles guardados.',daily:'Daily guardada para la clase de hoy.',tarea:'Tarea guardada.',
        mover:'Tablero actualizado.',cerrar:'Sprint cerrado. La revisión quedó guardada en el historial.'
      };
      return {ok:mensajes[String(fd.get('operacion'))]};
    } catch(err) {
      if(err instanceof ErrorScrum) return fail(err instanceof Conflicto?409:400,{error:err.message});
      return fail(503,{error:'No pudimos confirmar el guardado. Recargá el tablero antes de volver a intentarlo.'});
    }
  }
};
