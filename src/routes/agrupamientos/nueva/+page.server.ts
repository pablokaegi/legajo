import { fail, redirect } from '@sveltejs/kit';
import { listarCursos } from '$lib/server/services/cursos.js';
import { exigirStaff } from '$lib/server/agrupamientos/acceso.js';
import { rolesDe, puedeEvaluarConRoles, puedeEvaluarCurso, esAdmin } from '$lib/server/services/authz.js';
import { hoyDeClase } from '$lib/informes/fecha.js';
import { leerSumativas } from '$lib/server/services/sumativas.js';
import { columnasDe, descontarVinculadas } from '$lib/server/services/nucleos.js';
import { alumnosDe, divisiones, gestionaBancos, guardarDivision, mismaMatricula } from '$lib/server/agrupamientos/divisiones.js';
import { Aviso, nuevaDistribucion } from '$lib/server/agrupamientos/cierre.js';
import { promediar, validarPeriodo, padronValido } from '$lib/server/agrupamientos/periodo.js';
import type { PageServerLoad, Actions } from './$types';

export const load:PageServerLoad=async({locals,url})=>{
  const uid=await exigirStaff(locals.usuario);
  const [cursos, roles, lista]=await Promise.all([listarCursos().catch(()=>null),rolesDe(uid),divisiones()]);
  const admin=roles.some(r=>r.rol==='admin');
  const visibles=await Promise.all(lista.map(d=>gestionaBancos(uid,d)));
  const todas=(cursos??[]).map(c=>({id:c.id,nombre:c.displayname||c.fullname}));
  const materias=todas.filter(c=>puedeEvaluarConRoles(roles,c.id));
  const curso=Number(url.searchParams.get('curso'));
  const hoy=hoyDeClase();
  const fecha=new Date(hoy+'T12:00:00Z');
  fecha.setUTCDate(fecha.getUTCDate()+29);
  const libres=todas.filter(c=>!lista.some(d=>d.materias.includes(c.id)));
  return {hoy,hasta:fecha.toISOString().slice(0,10),admin,materias,caido:!cursos,scrum:url.searchParams.get('scrum')==='1',
    tipo:url.searchParams.get('tipo')==='trabajo'?'trabajo':'bancos',curso,
    disponibles:admin?libres:[],divisiones:lista.filter((_,i)=>visibles[i]).map(d=>({id:d.id,nombre:d.nombre,actual:d.materias.includes(curso)}))};
};

async function desempeno(curso:number,uid:number,ids:number[]) {
  const s=await leerSumativas(curso,ids,{padronCompleto:true});
  if (s.sinLectura.length) throw new Aviso('Moodle no devolvió todas las filas. Reintentá antes de armar grupos por desempeño.');
  const columnas=await columnasDe(curso,uid,Number(hoyDeClase().slice(0,4)),ids,s);
  const restantes=descontarVinculadas(s,columnas);
  const notas=promediar(ids.map(id=>[id,[...columnas.map(c=>c.filas[id]?.vigente),...Object.values(restantes.porAlumno[id]??{})]]));
  if (Object.keys(notas).length<2) throw new Aviso('Hacen falta al menos dos estudiantes con calificaciones. Podés elegir el sorteo.');
  return notas;
}

export const actions:Actions={
  division:async({locals,request})=>{
    const uid=await exigirStaff(locals.usuario);
    if (!(await esAdmin(uid))) return fail(403,{error:'Solo administración puede vincular las materias.'});
    const fd=await request.formData();
    const nombre=String(fd.get('nombre')??'').trim();
    const base=Number(fd.get('base'));
    const materias=[...new Set([base,...fd.getAll('materias').map(Number)])];
    const cursos=await listarCursos(true).catch(()=>null);
    if (!cursos) return fail(503,{error:'No se pudo consultar Moodle.'});
    if (!nombre || nombre.length>100 || materias.some(id=>!cursos.some(c=>c.id===id)))
      return fail(400,{error:'Completá el nombre y las materias del curso.'});
    const iguales=await mismaMatricula(materias).catch(()=>null);
    if (!iguales) return fail(400,{error:iguales===null?'No se pudo confirmar la matrícula.':'Revisá las materias. Deben tener los mismos estudiantes activos y ser al menos dos.'});
    try { await guardarDivision(nombre,base,materias); }
    catch { return fail(409,{error:'No se pudo vincular. Revisá que el nombre y las materias estén libres.'}); }
    redirect(303,'/agrupamientos/nueva?tipo=bancos&curso='+base);
  },
  crear:async({locals,request})=>{
    const uid=await exigirStaff(locals.usuario);
    const f=await request.formData();
    const titulo=String(f.get('titulo')??'').trim();
    const fecha=String(f.get('fecha')),hasta=String(f.get('hasta'));
    const tipo=f.get('tipo');
    const criterio=f.get('criterio');
    const tamano=Number(f.get('tamano'));
    if (!titulo || titulo.length>150 || !validarPeriodo(fecha,hasta,hoyDeClase()))
      return fail(400,{error:'Completá el título y un período válido. La fecha de fin debe ser hoy o posterior.'});
    if ((tipo!=='bancos' && tipo!=='trabajo') || (criterio!=='afinidad' && criterio!=='azar' && criterio!=='desempeno') ||
      (tipo==='bancos' && (criterio!=='afinidad' || tamano!==2)) || !Number.isInteger(tamano) || tamano<2 || tamano>10)
      return fail(400,{error:'Revisá el criterio y la cantidad de integrantes.'});
    let cursoMoodleId=Number(f.get('materia')), divisionId:number|null=null, cursoNombre='';
    if (tipo==='bancos') {
      const d=(await divisiones()).find(d=>d.id===Number(f.get('division')));
      if (!d || !(await gestionaBancos(uid,d))) return fail(403,{error:'Sin permiso para gestionar los bancos de este curso.'});
      cursoMoodleId=d.cursoBaseId; divisionId=d.id; cursoNombre=d.nombre;
    } else if (!(await puedeEvaluarCurso(uid,cursoMoodleId))) return fail(403,{error:'Elegí una materia a tu cargo.'});
    let id:number;
    try {
      const curso=(await listarCursos(true)).find(c=>c.id===cursoMoodleId);
      if (!curso) throw new Aviso('El curso dejó de estar disponible.');
      if (tipo==='trabajo') cursoNombre=(curso.displayname||curso.fullname).slice(0,200);
      const alumnos=await alumnosDe(cursoMoodleId);
      if (!padronValido(alumnos) || alumnos.length<tamano) throw new Aviso('Revisá la cantidad de estudiantes activos y el tamaño de los grupos.');
      const notas=criterio==='desempeno'?await desempeno(cursoMoodleId,uid,alumnos.map(a=>a.id)):undefined;
      id=await nuevaDistribucion({titulo,fecha,hasta,tipo,criterio,tamano,cursoMoodleId,cursoNombre,divisionId,createdBy:uid},alumnos,notas);
    } catch(e) { return e instanceof Aviso?fail(400,{error:e.message}):fail(503,{error:'No se pudo completar el armado. Revisá la conexión de Moodle y reintentá.'}); }
    const conScrum=tipo==='trabajo' && criterio!=='afinidad' && f.get('scrum')==='1';
    redirect(303,'/agrupamientos/'+id+(conScrum?'/scrum':''));
  }
};
