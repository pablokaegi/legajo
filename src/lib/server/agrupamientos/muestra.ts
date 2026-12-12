import { createHmac, timingSafeEqual } from 'node:crypto';
import { hoyDeClase } from '../../informes/fecha.js';
import { z } from 'zod';
import type { AlumnoRef, VotoParsed } from './tipos.js';

export interface SesionMuestra {
  id: number;
  estado: string;
  finalizado: boolean;
  criterio: string;
  tipo: string;
  fecha: string;
  hasta: string | null;
  semilla: string | null;
  modoVoto: string;
  cantidadEvaluar: number;
  permiteBloqueo: boolean;
  padronJson: string | null;
}

function fechaValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(valor + 'T12:00:00Z');
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

export function votacionAbierta(s: SesionMuestra, hoy = hoyDeClase()): boolean {
  if (s.finalizado || s.estado !== 'abierta' || s.criterio !== 'afinidad') return false;
  if (s.hasta !== null && (!fechaValida(s.hasta) || hoy > s.hasta)) return false;
  if (s.tipo === 'legado') return ['nominacion', 'calificacion'].includes(s.modoVoto) && s.cantidadEvaluar > 0;
  return (s.tipo === 'bancos' || s.tipo === 'trabajo') && s.modoVoto === 'calificacion' &&
    s.cantidadEvaluar === 5 && /^[a-f0-9]{64}$/i.test(s.semilla ?? '');
}

// Las nuevas altas esperan la próxima sesión. Quienes se dieron de baja
// dejan de poder votar y de aparecer en las encuestas de los demás.
const padron = z.array(z.object({ id: z.number().int().positive().safe(), nombre: z.string() }));

export function padronActivo(s: SesionMuestra, actuales: { id: number; fullname: string }[]): AlumnoRef[] {
  const nombres = new Map(actuales.map(a => [a.id, a.fullname.trim().slice(0, 200)]));
  if (nombres.size !== actuales.length || actuales.some(a => !Number.isSafeInteger(a.id) || a.id <= 0 || !nombres.get(a.id))) return [];
  if (s.tipo === 'legado' && !s.padronJson) return Array.from(nombres, ([id, nombre]) => ({ id, nombre }));
  if (!s.padronJson) return [];
  try {
    const ids = padron.parse(JSON.parse(s.padronJson)).map(a => a.id);
    if (ids.length !== new Set(ids).size) return [];
    return ids.filter(id => nombres.has(id)).map(id => ({ id, nombre: nombres.get(id)! }));
  } catch { return []; }
}

// Conservar el sorteo histórico para las sesiones anteriores a la incorporación de la semilla.
function prng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  const rand = prng(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Selecciona de forma determinística los `cantidad` compañeros que un alumno
 * debe evaluar. Determinística: si el alumno recarga la página obtiene los
 * mismos compañeros.
 */
export function asignarCompaneros(
  sesionId: number,
  votanteId: number,
  roster: AlumnoRef[],
  cantidad: number
): AlumnoRef[] {
  const otros = roster.filter((a) => a.id !== votanteId);
  const seed = sesionId * 100000 + votanteId;
  return shuffleSeeded(otros, seed).slice(0, Math.min(cantidad, otros.length));
}

/** Con el mismo padrón y semilla cada estudiante evalúa y recibe la misma cantidad.
 * Se barajan los IDs ordenados y se recorre esa ronda en desplazamientos sorteados.
 * Un cambio de orden o de nombre en Moodle no cambia las asignaciones. */
export function muestraDe(s: SesionMuestra, votanteId: number, roster: AlumnoRef[]): AlumnoRef[] {
  if (s.modoVoto === 'nominacion' || !roster.some(a => a.id === votanteId)) return [];
  if (s.tipo === 'legado') return asignarCompaneros(s.id, votanteId, roster, s.cantidadEvaluar);
  if (!s.semilla) return [];
  const semilla = createHmac('sha256', s.semilla).update('muestra:' + s.id).digest();
  const unicos = new Map(roster.map(a => [a.id, a]));
  const orden = shuffleSeeded([...unicos.values()].sort((a, b) => a.id - b.id), semilla.readUInt32BE(0));
  const posicion = orden.findIndex(a => a.id === votanteId);
  const saltos = shuffleSeeded(orden.slice(1).map((_, i) => i + 1), semilla.readUInt32BE(4));
  return saltos.slice(0, 5).map(salto => orden[(posicion + salto) % orden.length]);
}

type Enlace = { id: number; votoToken: string | null; semilla: string | null };

export function paseIndividual(s: Enlace, alumnoId: number, secreto: string | undefined): string {
  const clave = secreto && secreto.length >= 32 ? secreto : s.semilla;
  if (!clave || clave.length < 32 || !s.votoToken || !Number.isSafeInteger(alumnoId) || alumnoId <= 0) return '';
  const firma = createHmac('sha256', clave)
    .update(['agrupamientos-v1', s.id, s.votoToken, alumnoId].join(':')).digest('base64url');
  return alumnoId + '.' + firma;
}

export function verificarPase(s: Enlace, pase: string | null, secreto: string | undefined): number | null {
  if (!pase || !/^[1-9]\d{0,15}\.[A-Za-z0-9_-]{43}$/.test(pase)) return null;
  const id = Number(pase.split('.')[0]);
  const esperado = paseIndividual(s, id, secreto);
  return esperado.length === pase.length && timingSafeEqual(Buffer.from(esperado), Buffer.from(pase)) ? id : null;
}

export function validarVoto(s: SesionMuestra, roster: AlumnoRef[], fd: FormData, votanteFijo?: number):
  { voto: VotoParsed } | { error: string } {
  if (!votacionAbierta(s)) return { error: 'La votación no está disponible.' };
  const porId = new Map(roster.map(a => [a.id, a]));
  if (porId.size !== roster.length || roster.some(a => !Number.isSafeInteger(a.id) || a.id <= 0))
    return { error: 'No se pudo verificar la lista del curso.' };
  const votanteRaw = fd.get('votanteMoodleId');
  const votante = typeof votanteRaw === 'string' && /^[1-9]\d*$/.test(votanteRaw) && fd.getAll('votanteMoodleId').length === 1
    ? porId.get(Number(votanteRaw)) : undefined;
  if (!votante || (votanteFijo != null && votante.id !== votanteFijo)) return { error: 'Votante inválido.' };

  const nom = s.modoVoto === 'nominacion';
  const asignados = new Set(muestraDe(s, votante.id, roster).map(a => a.id));
  const raw = fd.get('calificaciones');
  const invalido = { error: 'Revisá la selección y los puntajes. Si cambió el curso, recargá la página.' };
  if (typeof raw !== 'string' || raw.length > 64000 || fd.getAll('calificaciones').length !== 1) return invalido;
  let datos: unknown;
  try { datos = JSON.parse(raw); } catch { return invalido; }
  if (!Array.isArray(datos) || !datos.length ||
      (nom ? datos.length > s.cantidadEvaluar : datos.length !== asignados.size)) return invalido;
  const vistos = new Set<number>();
  const calificaciones: VotoParsed['calificaciones'] = [];
  for (const dato of datos) {
    if (!dato || typeof dato !== 'object' || Array.isArray(dato)) return invalido;
    const alumno = porId.get(dato.id);
    if (!alumno || alumno.id === votante.id || vistos.has(alumno.id) || (!nom && !asignados.has(alumno.id)))
      return invalido;
    const puntaje = nom ? 5 : dato.puntaje;
    if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) return invalido;
    vistos.add(alumno.id);
    calificaciones.push({ id: alumno.id, nombre: alumno.nombre, puntaje });
  }
  if (s.tipo === 'legado' && !nom && calificaciones.every(c => c.puntaje === 1))
    return { error: 'En esta votación anterior no se admite asignar 1 a todos.' };

  const bloqueos = fd.getAll('bloqueadoMoodleId');
  const valor = bloqueos[0] ?? '';
  if (bloqueos.length > 1 || typeof valor !== 'string') return invalido;
  const bloqueado = /^[1-9]\d*$/.test(valor) ? porId.get(Number(valor)) : undefined;
  if (valor && (!s.permiteBloqueo || !bloqueado || bloqueado.id === votante.id || (nom && vistos.has(bloqueado.id))))
    return { error: 'Revisá el pedido de separación. Podés elegir a una sola persona del curso.' };
  return { voto: {
    votanteMoodleId: votante.id, votanteNombre: votante.nombre, calificaciones,
    bloqueadoMoodleId: bloqueado?.id ?? null, bloqueadoNombre: bloqueado?.nombre ?? null
  } };
}

export function nombresVisibles(alumnos: AlumnoRef[]) {
  const cantidades = new Map<string, number>();
  for (const { nombre } of alumnos) cantidades.set(nombre, (cantidades.get(nombre) ?? 0) + 1);
  return alumnos.map(({ id, nombre }) => ({
    id, nombre: cantidades.get(nombre) === 1 ? nombre : nombre + ' · ID Moodle ' + id
  }));
}

// La pantalla pública recibe únicamente la asignación y el estado del titular
// del pase. El selector de separación y las nominaciones necesitan los demás nombres.
export function datosKiosko(s: SesionMuestra & { titulo: string; cursoNombre: string },
  alumnos: AlumnoRef[], votaron: Set<number>, fijo: number | null = null) {
  const modo = s.modoVoto === 'nominacion' ? 'nominacion' as const : 'calificacion' as const;
  const yaVotaron = fijo !== null ? (votaron.has(fijo) ? [fijo] : []) : alumnos.filter(a => votaron.has(a.id)).map(a => a.id);
  const cerrada = !votacionAbierta(s);
  const asignaciones: Record<number, AlumnoRef[]> = {};
  const visibles = cerrada || (fijo !== null && (votaron.has(fijo) || !alumnos.some(a => a.id === fijo)))
    ? [] : nombresVisibles(alumnos);
  if (modo === 'calificacion') {
    for (const a of visibles) {
      if ((fijo === null || fijo === a.id) && !votaron.has(a.id)) asignaciones[a.id] = muestraDe(s, a.id, visibles);
    }
  }
  const roster = fijo !== null && modo === 'calificacion' && !s.permiteBloqueo
    ? visibles.filter(a => a.id === fijo || asignaciones[fijo]?.some(b => b.id === a.id))
    : visibles;
  return {
    titulo: s.titulo, cursoNombre: s.cursoNombre, tipo: s.tipo, maxElecciones: s.cantidadEvaluar,
    permiteBloqueo: s.permiteBloqueo, roster, yaVotaron, asignaciones, modo, fijo, cerrada
  };
}

export async function enviarVoto(s: SesionMuestra, alumnos: AlumnoRef[], fd: FormData,
  guardar: (id: number, voto: VotoParsed, token: string | undefined, alumnos: AlumnoRef[]) => Promise<'ya_voto' | 'cerrada' | 'ok'>,
  pase?: { id: number; token: string }):Promise<{ok:true}|{estado:400|409|503;error:string}> {
  const voto = validarVoto(s, alumnos, fd, pase?.id);
  if ('error' in voto) return { estado: 400 as const, error: voto.error };
  try {
    const resultado = await guardar(s.id, voto.voto, pase?.token, alumnos);
    if (resultado === 'ok') return { ok: true as const };
    return { estado: 409 as const, error: resultado === 'ya_voto' ? 'El voto ya fue registrado.' : 'La votación ya no está disponible.' };
  } catch {
    return { estado: 503 as const, error: 'No se pudo guardar el voto. Volvé a intentar.' };
  }
}
