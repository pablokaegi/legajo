import type { AlumnoRef } from './tipos.js';

export function fechaValida(dia:string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(dia)) return false;
  const t = new Date(dia+'T12:00:00Z');
  return Number.isFinite(+t) && t.toISOString().slice(0,10)===dia;
}

export function validarPeriodo(fecha:string,hasta:string,hoy:string) {
  return fechaValida(fecha) && fechaValida(hasta) && fecha <= hasta && hasta >= hoy;
}

export function padronValido(p:AlumnoRef[]) {
  return p.length >= 2 && new Set(p.map(a=>a.id)).size === p.length &&
    p.every(a=>Number.isSafeInteger(a.id) && a.id>0 && !!a.nombre.trim());
}

export function gruposActuales(raw:string, personas:AlumnoRef[]):AlumnoRef[][] {
  const alumnos = new Map(personas.map(a=>[a.id,a]));
  try {
    const valor:unknown = JSON.parse(raw);
    if (!Array.isArray(valor) || !valor.every(Array.isArray)) return [];
    return valor.map(g=>g.flatMap(m=>alumnos.get(m?.id)??[]));
  } catch { return []; }
}

export function promediar(filas: [number, (number|null|undefined)[]][]) {
  const notas:Record<number,number> = {};
  for (const [id,fila] of filas) {
    const valores = fila.filter((n):n is number=>typeof n==='number' && Number.isFinite(n) && n>=0 && n<=10);
    if (valores.length) notas[id]=valores.reduce((a,b)=>a+b,0)/valores.length;
  }
  return notas;
}
