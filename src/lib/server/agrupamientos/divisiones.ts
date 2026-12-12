import { db } from '../db/index.js';
import { divisionesAula, materiasDivision } from '../db/schema.js';
import { rolesDe, puedeEvaluarConRoles, idCursoDeAlcance } from '../services/authz.js';
import { listarAlumnosDeCurso } from '../services/cursos.js';

// La institución establece qué materias comparten una división. Ni el nombre
// de Moodle ni una coincidencia de alumnos crean vínculos por sí solos.
export type Division = { id:number; nombre:string; cursoBaseId:number; materias:number[] };
export async function divisiones(): Promise<Division[]> {
  const [lista, materias] = await Promise.all([
    db.select().from(divisionesAula).orderBy(divisionesAula.nombre),
    db.select().from(materiasDivision)
  ]);
  return lista.map(d => ({...d, materias:materias.filter(m=>m.divisionId===d.id).map(m=>m.cursoMoodleId)}))
    .filter(d=>d.materias.includes(d.cursoBaseId));
}

export async function divisionDe(materiaId:number) {
  return (await divisiones()).find(d=>d.materias.includes(materiaId)) ?? null;
}

export async function alumnosDe(id:number) {
  const lista = await listarAlumnosDeCurso(id);
  return lista.map(a=>({id:a.id,nombre:a.fullname.trim().slice(0,200)})).sort((a,b)=>a.id-b.id);
}

export async function mismaMatricula(ids:number[]) {
  if (!ids.length) return false;
  const padrones = await Promise.all(ids.map(alumnosDe));
  const base = padrones[0];
  return base.length >= 2 && new Set(base.map(a=>a.id)).size===base.length &&
    padrones.every(p=>p.length===base.length && p.every((a,i)=>a.id===base[i].id && !!a.nombre));
}

// Si un docente solo tiene otra materia, revalidar matrícula antes de darle
// acceso a la nómina completa. La asignación de gabinete se controla aparte.
export async function gestionaBancos(uid:number, d:Division) {
  const roles = await rolesDe(uid);
  if (roles.some(r=>r.rol==='admin'||r.rol==='directivo')) return true;
  const pre = roles.filter(r=>r.rol==='preceptor');
  if (pre.length && pre.every(r=>r.scope===null)) return true;
  const autorizadas = d.materias.filter(id=>puedeEvaluarConRoles(roles,id) ||
    pre.some(r=>idCursoDeAlcance(r.scope)===id));
  if (autorizadas.includes(d.cursoBaseId)) return true;
  if (!autorizadas.length) return false;
  return mismaMatricula([d.cursoBaseId,autorizadas[0]]).catch(()=>false);
}

export async function guardarDivision(nombre:string, cursoBaseId:number, ids:number[]) {
  return db.transaction(async tx=>{
    const [fila] = await tx.insert(divisionesAula).values({nombre,cursoBaseId});
    await tx.insert(materiasDivision).values(ids.map(cursoMoodleId=>({cursoMoodleId,divisionId:fila.insertId})));
    return fila.insertId;
  });
}
