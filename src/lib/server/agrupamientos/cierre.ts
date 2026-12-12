import { and, desc, eq, lte, gte, getTableColumns, sql } from 'drizzle-orm';
import { randomUUID, randomBytes, randomInt } from 'node:crypto';
import { db } from '../db/index.js';
import { agrupamientoSesiones as sesiones, agrupamientoGrupos as grupos, agrupamientoVotos as votos,
  divisionesAula, aulaPlanos, type AgrupamientoSesion as Sesion } from '../db/schema.js';
import { hoyDeClase } from '../../informes/fecha.js';
import { distribuir } from './distribuir.js';
import { gruposActuales, padronValido, validarPeriodo } from './periodo.js';
import { muestraDe, votacionAbierta } from './muestra.js';
import type { AlumnoRef, VotoParsed, Calificacion } from './tipos.js';
import type { Division } from './divisiones.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export class Aviso extends Error {}

function parseCalificaciones(raw: string): Calificacion[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.map(c => ({id:Number(c.id), nombre:String(c.nombre??''),puntaje:Number(c.puntaje)}))
      .filter(c=>Number.isInteger(c.id) && c.id>0 && Number.isInteger(c.puntaje) && c.puntaje>=1 && c.puntaje<=5);
  } catch { return []; }
}

export async function listarVotos(sesionId:number, tx:Tx|typeof db=db):Promise<VotoParsed[]> {
  const rows=await tx.select().from(votos).where(eq(votos.sesionId,sesionId)).orderBy(votos.votanteNombre);
  return rows.map(r=>({id:r.id,votanteMoodleId:r.votanteMoodleId,votanteNombre:r.votanteNombre,
    calificaciones:parseCalificaciones(r.calificaciones),bloqueadoMoodleId:r.bloqueadoMoodleId,bloqueadoNombre:r.bloqueadoNombre}));
}

async function bloquear(tx:Tx,id:number) {
  const [s] = await tx.select({...getTableColumns(sesiones),
    fecha:sql<string>`date_format(${sesiones.fecha}, '%Y-%m-%d')`}).from(sesiones).where(eq(sesiones.id,id)).for('update');
  if (!s) throw new Aviso('La votación ya no está disponible.');
  return s;
}

// Serializar altas sobre la misma división. Dos docentes no pueden reservar
// el mismo período aunque creen el plano desde materias distintas.
async function reservar(tx:Tx, divisionId:number, desde:string, hasta:string) {
  const [fila] = await tx.select().from(divisionesAula).where(eq(divisionesAula.id,divisionId)).for('update');
  if (!fila || !validarPeriodo(desde,hasta,hoyDeClase())) throw new Aviso('Revisá las fechas del período.');
  const [otra] = await tx.select().from(sesiones).where(and(eq(sesiones.divisionId,divisionId),
    eq(sesiones.tipo,'bancos'),eq(sesiones.finalizado,false),lte(sesiones.fecha,hasta),gte(sesiones.hasta,desde))).limit(1);
  if (otra) throw new Aviso('El curso ya tiene bancos reservados para ese período en «'+otra.titulo+'». Elegí otras fechas o finalizá la distribución anterior.');
}

async function guardarResultado(tx:Tx,s:Sesion, padron:AlumnoRef[], respuestas:VotoParsed[], notas?:Record<number,number>, origenAnterior:string|null=null) {
  if (s.grupoId) return;
  if (!padronValido(padron) || s.tipo==='legado') throw new Aviso('Revisá la matrícula y la división del curso.');
  const bancos=s.tipo==='bancos';
  let anteriores:number[][]=[];
  if (bancos && s.divisionId) {
    const [ultimo] = await tx.select({datos:grupos.gruposJson}).from(sesiones)
      .innerJoin(grupos,eq(grupos.id,sesiones.grupoId))
      .where(and(eq(sesiones.divisionId,s.divisionId),eq(sesiones.tipo,'bancos'),lte(sesiones.fecha,s.fecha)))
      .orderBy(desc(sesiones.fecha),desc(grupos.id)).limit(1);
    if (ultimo) anteriores=gruposActuales(ultimo.datos,padron).map(g=>g.map(a=>a.id));
  }
  const resultado=distribuir(padron,respuestas,{tipo:s.tipo,criterio:s.criterio,tamano:s.tamano,notas,anteriores});
  const gruposJson=JSON.stringify(resultado);
  const [g]=await tx.insert(grupos).values({sesionId:s.id,nombre:s.titulo,modo:bancos?'ubicacion':s.criterio,gruposJson,metaJson:origenAnterior});
  if (bancos) await tx.insert(aulaPlanos).values({
    cursoMoodleId:s.cursoMoodleId,cursoNombre:s.cursoNombre,nombre:s.titulo,columnas:3,
    bancosJson:gruposJson,origen:'votacion',sesionId:s.id,vigente:true,createdBy:s.createdBy
  });
  await tx.update(sesiones).set({estado:'cerrada',grupoId:g.insertId,votoToken:null,updatedAt:new Date()}).where(eq(sesiones.id,s.id));
}

type Nueva = Pick<Sesion,'titulo'|'tipo'|'criterio'|'cursoMoodleId'|'cursoNombre'|'divisionId'|'fecha'|'tamano'|'createdBy'> & {hasta:string};
export async function nuevaDistribucion(d:Nueva, padron:AlumnoRef[], notas?:Record<number,number>) {
  if (!padronValido(padron) || !validarPeriodo(d.fecha,d.hasta,hoyDeClase())) throw new Aviso('Revisá la matrícula y el período.');
  return db.transaction(async tx=>{
    if (d.tipo==='bancos') {
      if (!d.divisionId || d.criterio!=='afinidad' || d.tamano!==2) throw new Aviso('Revisá la división.');
      await reservar(tx,d.divisionId,d.fecha,d.hasta);
    }
    const votar=d.criterio==='afinidad';
    const [r]=await tx.insert(sesiones).values({...d,estado:'abierta',cantidadEvaluar:5,modoVoto:'calificacion',
      permiteBloqueo:votar,semilla:votar?randomBytes(32).toString('hex'):null,votoToken:votar?randomUUID():null,
      padronJson:JSON.stringify(padron)});
    if (!votar) await guardarResultado(tx,await bloquear(tx,r.insertId),padron,[],notas);
    return r.insertId;
  });
}

function fila(sesionId:number,v:VotoParsed) {
  return {sesionId,votanteMoodleId:v.votanteMoodleId,votanteNombre:v.votanteNombre,
    calificaciones:JSON.stringify(v.calificaciones),bloqueadoMoodleId:v.bloqueadoMoodleId,bloqueadoNombre:v.bloqueadoNombre};
}

export async function registrarVoto(id:number,voto:VotoParsed,token:string|undefined,padron:AlumnoRef[]):Promise<'ok'|'ya_voto'|'cerrada'> {
  return db.transaction(async tx=>{
    const s=await bloquear(tx,id);
    if (!votacionAbierta(s) || (token!==undefined && token!==s.votoToken) || !padronValido(padron) ||
      !padron.some(a=>a.id===voto.votanteMoodleId)) return 'cerrada';
    const previos=await listarVotos(id,tx);
    if (previos.some(v=>v.votanteMoodleId===voto.votanteMoodleId)) return 'ya_voto';
    await tx.insert(votos).values(fila(id,voto));
    const emitidos=[...previos,voto];
    if (s.tipo!=='legado' && padron.every(a=>emitidos.some(v=>v.votanteMoodleId===a.id)))
      await guardarResultado(tx,s,padron,emitidos);
    return 'ok';
  });
}

export async function cerrar(id:number, padron:AlumnoRef[], opciones:{parcial:boolean;simular:boolean;division?:Division;hasta?:string}) {
  return db.transaction(async tx=>{
    const s=await bloquear(tx,id);
    if (s.grupoId) return;
    if (s.finalizado || !padronValido(padron)) throw new Aviso('Revisá la matrícula y el estado de la votación.');
    const emitidos=await listarVotos(id,tx);
    const origen=s.tipo==='legado'?JSON.stringify({fechaVotacion:s.fecha,materiaId:s.cursoMoodleId,materia:s.cursoNombre}):null;
    const faltan=padron.filter(a=>!emitidos.some(v=>v.votanteMoodleId===a.id));
    if (s.tipo==='legado') {
      const d=opciones.division;
      const fecha=hoyDeClase(), hasta=opciones.hasta??'';
      if (!d || !d.materias.includes(s.cursoMoodleId) || !emitidos.length)
        throw new Aviso('Para recuperar los votos, vinculá la materia con su curso.');
      await reservar(tx,d.id,fecha,hasta);
      const cambios={tipo:'bancos' as const,divisionId:d.id,cursoMoodleId:d.cursoBaseId,cursoNombre:d.nombre,
        fecha,hasta,padronJson:JSON.stringify(padron)};
      await tx.update(sesiones).set(cambios).where(eq(sesiones.id,id));
      Object.assign(s,cambios);
    } else if (opciones.simular && votacionAbierta(s)) {
      for (const a of faltan) {
        const lista=muestraDe(s,a.id,padron);
        const evitar=a===faltan[0]?lista[0]:null;
        const v={votanteMoodleId:a.id,votanteNombre:a.nombre,calificaciones:lista.map(c=>({...c,puntaje:randomInt(1,6)})),
          bloqueadoMoodleId:evitar?.id??null,bloqueadoNombre:evitar?.nombre??null};
        await tx.insert(votos).values(fila(id,v));
        emitidos.push(v);
      }
    }
    if (!opciones.parcial && padron.some(a=>!emitidos.some(v=>v.votanteMoodleId===a.id)))
      throw new Aviso('Todavía faltan votos. Confirmá el cierre parcial.');
    if (!emitidos.some(v=>padron.some(a=>a.id===v.votanteMoodleId))) throw new Aviso('Hace falta al menos un voto del curso.');
    await guardarResultado(tx,s,padron,emitidos,undefined,origen);
  });
}

export async function finalizar(id:number,conResultado:boolean) {
  await db.transaction(async tx=>{
    const s=await bloquear(tx,id);
    if (s.tipo==='legado' || !!s.grupoId!==conResultado || s.finalizado)
      throw new Aviso('El estado cambió. Recargá la página.');
    await tx.update(sesiones).set({finalizado:true,estado:'cerrada',votoToken:null,updatedAt:new Date()}).where(eq(sesiones.id,id));
    await tx.update(aulaPlanos).set({vigente:false}).where(and(eq(aulaPlanos.sesionId,id),eq(aulaPlanos.origen,'votacion')));
  });
}
