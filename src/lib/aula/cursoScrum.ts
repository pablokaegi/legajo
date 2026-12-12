import type { EquipoScrum, Sprint } from './scrum.js';
import { ErrorScrum } from './scrum.js';

type Alumno={id:number;nombre:string};
export type Periodo={desde:string;hasta:string;finalizado:boolean};

// Los números no se reasignan ante una baja. Las altas de Moodle no pasan
// a formar parte de equipos que ya se habían confirmado.
export function miembrosVigentes(grupos:number[][], padron:Alumno[]) {
  const porId=new Map(padron.map(a=>[a.id,a]));
  return grupos.map((g,i)=>({numero:i+1,alumnos:g.flatMap(id=>porId.get(id)??[])}));
}

export function identificar(fd:FormData, grupoId:number, cantidad:number) {
  const numero=(k:string)=>{
    const v=fd.get(k);
    if(fd.getAll(k).length!==1 || typeof v!=='string' || !/^(0|[1-9]\d{0,9})$/.test(v))
      throw new ErrorScrum('Revisá el equipo y la versión del tablero.');
    return Number(v);
  };
  const equipo=numero('equipo'), revision=numero('revision');
  if (numero('grupoId')!==grupoId || equipo<1 || equipo>cantidad) throw new ErrorScrum('El equipo no corresponde a este trabajo.');
  const todos=fd.has('todos');
  if(todos && (fd.get('operacion')!=='iniciar' || fd.get('todos')!=='si' || revision!==0))
    throw new ErrorScrum('Solo el primer sprint se puede iniciar para todos los equipos juntos.');
  return {equipo,revision,todos};
}

export function resumen(e:EquipoScrum,hoy:string) {
  const sprint=e.sprints.at(-1);
  const ultima=sprint?.dailies.at(-1);
  return {
    nombre:e.nombre, numeroSprint:sprint?.numero??0, lider:sprint?.lider??null, referente:sprint?.referente??null,
    cerrada:!!sprint?.cierre, vencida:!!sprint && !sprint.cierre && sprint.hasta<hoy,
    futura:!!sprint && hoy<sprint.desde, dailyHoy:ultima?.fecha===hoy,
    necesitaAyuda:!!ultima?.bloqueo && !sprint?.cierre,
    hechas:sprint?.tareas.filter(t=>t.estado==='hecha').length??0,
    total:sprint?.tareas.filter(t=>t.estado!=='pendiente').length??0
  };
}

export function permisos(p:Periodo,s:Sprint|undefined,hoy:string,alumnos:Alumno[]) {
  const activo=!p.finalizado && p.desde<=hoy && hoy<=p.hasta && alumnos.length>0;
  const enPlazo=!!s && !s.cierre && hoy<=s.hasta;
  const rolesValidos=!!s && alumnos.some(a=>a.id===s.lider) && alumnos.some(a=>a.id===s.referente)
    && (alumnos.length===1 || s.lider!==s.referente);
  return {
    iniciar:activo && (!s || !!s.cierre), roles:activo && enPlazo, rolesValidos,
    tareas:activo && enPlazo && rolesValidos,
    daily:activo && enPlazo && rolesValidos && !!s && s.desde<=hoy,
    cerrar:!!s && !s.cierre && s.desde<=hoy && alumnos.length>0
  };
}

export function sugerirRoles(alumnos:Alumno[],previo?:Sprint) {
  const ids=alumnos.map(a=>a.id);
  const siguiente=(id?:number)=>ids[(ids.indexOf(id??-1)+1)%ids.length];
  const lider=siguiente(previo?.lider);
  let referente=previo?siguiente(previo.referente):siguiente(lider);
  if (referente===lider) referente=siguiente(lider);
  return {lider,referente};
}
