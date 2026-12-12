import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import type { AlumnoRef, VotoParsed } from './tipos.js';
import { hoyDeClase } from '../../informes/fecha.js';
import { fechaValida } from './periodo.js';
import { ROL_POR_ID } from './roles.js';

export const valoracion = z.enum(['funciono', 'regular', 'no_funciono']);
export const respuesta = z.object({
  respuesta: valoracion,
  comentario: z.string().trim().max(500).transform(s => s || null)
});
export const evaluacionAdulta = z.object({
  evaluacion: valoracion,
  nota: z.string().trim().max(1000).transform(s => s || null)
});

export function hashEncuesta(valor: unknown) {
  if (typeof valor !== 'string' || !/^[a-f0-9]{64}$/.test(valor)) return null;
  return createHash('sha256').update(valor).digest('hex');
}

export function nuevaEncuesta() {
  const clave = randomBytes(32).toString('hex');
  return { clave, tokenHash: hashEncuesta(clave)! };
}

type Periodo = { grupoId: number | null; estado: string; finalizado: boolean; hasta: string | null };
export function finalizado(sesion: Periodo, hoy = hoyDeClase()) {
  return sesion.estado === 'cerrada' && !!sesion.grupoId &&
    (sesion.finalizado || (!!sesion.hasta && fechaValida(sesion.hasta) && sesion.hasta < hoy));
}

// Sólo se usan IDs de la agrupación guardada. Los nombres se obtienen del padrón vigente.
const gruposSchema = z.array(z.array(z.object({ id: z.number().int().positive().safe(), rol: z.unknown().optional() })).min(1)).min(1);
function integrantes(raw: string) {
  try {
    const grupos = gruposSchema.parse(JSON.parse(raw));
    const ids = grupos.flat().map(a => a.id);
    return new Set(ids).size === ids.length ? grupos : null;
  } catch {
    return null;
  }
}

export function leerGrupos(raw: string): number[][] | null {
  return integrantes(raw)?.map(fila => fila.map(a => a.id)) ?? null;
}

// Una agrupación antigua con integrantes fuera de matrícula puede incluir su
// nombre en comentarios. No exponerla ni permitir modificaciones en ese caso.
export function gruposLegado(raw: string, padron: AlumnoRef[]) {
  const grupos = integrantes(raw);
  const actuales = new Map(padron.map(a => [a.id, a.nombre]));
  if (!grupos || !grupos.flat().every(a => actuales.has(a.id))) return null;
  return grupos.map(fila => fila.map(({ id, rol: valor }) => {
    const rol = typeof valor === 'string' && ROL_POR_ID.has(valor) ? valor : undefined;
    return { id, nombre: actuales.get(id)!, rol };
  }));
}

/** Antes de construir un grafo, recortar los dos extremos y resolver nombres desde Moodle. */
export function votosActivos(votos: VotoParsed[], padron: AlumnoRef[]): VotoParsed[] {
  const nombres = new Map(padron.map(a => [a.id, a.nombre]));
  const votaron = new Set<number>();
  const activos: VotoParsed[] = [];
  for (const v of votos) {
    const id = v.votanteMoodleId;
    if (!nombres.has(id) || votaron.has(id)) continue;
    votaron.add(id);
    const vistos = new Set<number>([id]);
    const calificaciones: VotoParsed['calificaciones'] = [];
    for (const c of v.calificaciones) {
      if (vistos.has(c.id) || !nombres.has(c.id) || !Number.isInteger(c.puntaje) || c.puntaje < 1 || c.puntaje > 5) continue;
      vistos.add(c.id);
      calificaciones.push({ id: c.id, nombre: nombres.get(c.id)!, puntaje: c.puntaje });
    }
    const otro = v.bloqueadoMoodleId;
    const bloqueo = otro && otro !== id && nombres.has(otro) ? otro : null;
    activos.push({ votanteMoodleId: id, votanteNombre: nombres.get(id)!, calificaciones,
      bloqueadoMoodleId: bloqueo, bloqueadoNombre: bloqueo ? nombres.get(bloqueo)! : null });
  }
  return activos;
}

type Progreso = { alumnoMoodleId: number; respondio: boolean; vigente: boolean };
export function participantes(grupos: number[][], padron: AlumnoRef[], avances: Progreso[]) {
  const nombres = new Map(padron.map(a => [a.id, a.nombre]));
  const porAlumno = new Map(avances.map(a => [a.alumnoMoodleId, a]));
  return grupos.flatMap((grupo, i) => grupo.filter(id => nombres.has(id)).map(id => {
    const avance = porAlumno.get(id);
    // Proyección explícita para gestión. No difundir el voto, el hash ni el contenido de la encuesta.
    return {
      id, nombre: nombres.get(id)!, grupo: i + 1,
      respondio: !!avance?.respondio, vigente: !!avance?.vigente && !avance.respondio
    };
  }));
}

type Historial = { fecha: string; titulo: string; gruposJson: string; tipo: string };
type Vínculo = { nombre: string; puntaje: number; orden: number };
type Anterior = { fecha: string; titulo: string; tipo: string; companeros: string[] };
type Devolucion = { alumnoMoodleId: number; respuesta: string | null; comentario: string | null };

// Este detalle se construye únicamente para gabinete o administración y en el mismo curso.
export function detalleReservado(
  padron: AlumnoRef[], votos: VotoParsed[], historia: Historial[], devoluciones: Devolucion[]
) {
  const nombres = new Map(padron.map(a => [a.id, a.nombre]));
  const info = new Map(padron.map(a => [a.id, {
    emitidas: [] as Vínculo[], recibidas: [] as Vínculo[],
    pideSepararse: null as string | null, pidieronSepararse: [] as string[],
    historial: [] as Anterior[], respuesta: null as string | null, comentario: null as string | null
  }]));

  for (const v of votosActivos(votos, padron)) {
    const id = v.votanteMoodleId;
    const emisor = info.get(id);
    for (const [indice, c] of v.calificaciones.entries()) {
      emisor?.emitidas.push({ nombre: c.nombre, puntaje: c.puntaje, orden: indice + 1 });
      info.get(c.id)?.recibidas.push({ nombre: v.votanteNombre, puntaje: c.puntaje, orden: indice + 1 });
    }
    const otro = v.bloqueadoMoodleId;
    if (otro && otro !== id && nombres.has(otro)) {
      if (emisor) emisor.pideSepararse = nombres.get(otro)!;
      info.get(otro)?.pidieronSepararse.push(nombres.get(id)!);
    }
  }
  for (const h of historia) {
    for (const grupo of leerGrupos(h.gruposJson) ?? []) {
      for (const id of grupo) {
        info.get(id)?.historial.push({
          fecha: h.fecha, titulo: h.titulo, tipo: h.tipo,
          companeros: grupo.filter(i => i !== id && nombres.has(i)).map(i => nombres.get(i)!)
        });
      }
    }
  }
  for (const d of devoluciones) {
    const a = info.get(d.alumnoMoodleId);
    if (a && d.respuesta) {
      a.respuesta = d.respuesta;
      a.comentario = d.comentario;
    }
  }
  return Object.fromEntries(info);
}
