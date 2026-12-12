import { z } from 'zod';

export class ErrorScrum extends Error {}

const id = z.number().int().positive().max(2147483647);
const dia = z.string().date().regex(/^[1-9]/);
const estado = z.enum(['pendiente', 'hacer', 'curso', 'hecha']);
const texto = (max: number, min = 1) => z.string().trim().min(min).max(max)
  .regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/);
const maxTareas = 200;
const maxBytes = 2_000_000;
const roles = { lider: id, referente: id };
const tarjeta = {
  titulo: texto(120), responsable: id.nullable(), estado, evidencia: texto(300, 0)
};
const reunion = {
  vocero: id, logro: texto(400), proximo: texto(400), bloqueo: texto(400, 0)
};
const revision = { producto: texto(400), mantener: texto(400), mejorar: texto(400) };
const plan = { objetivo: texto(240), listo: texto(240), desde: dia, hasta: dia };

const tarea = z.object({ id, ...tarjeta }).strict();
const daily = z.object({ fecha: dia, ...reunion }).strict();
const cierre = z.object({ fecha: dia, ...revision }).strict();
const sprint = z.object({
  numero: id, ...roles, ...plan, dailies: z.array(daily),
  cierre: cierre.nullable(), tareas: z.array(tarea).max(maxTareas)
}).strict();
const esquema = z.object({ nombre: texto(50), sprints: z.array(sprint) }).strict();

export type EstadoTarea = z.infer<typeof estado>;
export type Tarea = z.infer<typeof tarea>;
export type Daily = z.infer<typeof daily>;
export type Cierre = z.infer<typeof cierre>;
export type Sprint = z.infer<typeof sprint>;
export type EquipoScrum = z.infer<typeof esquema>;

const idForm = z.string().regex(/^[1-9]\d{0,9}$/).transform(Number).pipe(id);
const opcional = z.union([idForm, z.literal('').transform(() => null)]).default('');
const configurar = { nombre: texto(50), lider: idForm, referente: idForm };
const formulario = z.discriminatedUnion('operacion', [
  z.object({ operacion: z.literal('iniciar'), ...configurar, ...plan }).strict(),
  z.object({ operacion: z.literal('roles'), ...configurar }).strict(),
  z.object({ operacion: z.literal('tarea'), ...tarjeta,
    id: opcional, responsable: opcional, evidencia: tarjeta.evidencia.default('') }).strict(),
  z.object({ operacion: z.literal('mover'), id: idForm, estado,
    evidencia: tarjeta.evidencia.optional() }).strict(),
  z.object({ operacion: z.literal('daily'), ...reunion, vocero: idForm,
    bloqueo: reunion.bloqueo.default('') }).strict(),
  z.object({ operacion: z.literal('cerrar'), ...revision }).strict()
]);

function leerFormulario(fd: FormData) {
  const campos = new Map<string, string>();
  fd.forEach((valor, clave) => {
    if (campos.has(clave) || typeof valor !== 'string')
      throw new ErrorScrum('Hay campos repetidos o inválidos. Recargá el tablero.');
    campos.set(clave, valor);
  });
  // La ruta verifica la identidad del equipo, el grupo aprobado y la revisión.
  for (const clave of ['equipo', 'grupoId', 'revision']) campos.delete(clave);
  const entrada = formulario.safeParse(Object.fromEntries(campos));
  if (!entrada.success) {
    const fallo = entrada.error.issues[0];
    if (fallo.code === 'too_big') throw new ErrorScrum('Acortá el texto a ' + fallo.maximum + ' caracteres.');
    if (['desde', 'hasta'].includes(String(fallo.path[0]))) throw new ErrorScrum('Revisá las fechas del sprint.');
    if (['lider', 'referente', 'vocero', 'responsable'].includes(String(fallo.path[0])))
      throw new ErrorScrum('Elegí integrantes válidos del equipo.');
    throw new ErrorScrum('Revisá la operación y completá los campos obligatorios.');
  }
  return entrada.data;
}

function validarTarea(t: Tarea) {
  if ((t.estado === 'curso' || t.estado === 'hecha') && t.responsable === null)
    throw new ErrorScrum('Elegí un responsable para la tarea antes de comenzarla o terminarla.');
  if (t.estado === 'hecha' && !t.evidencia)
    throw new ErrorScrum('Registrá una evidencia de lo realizado antes de dar la tarea por hecha.');
}

const ilegible = 'No se pudo verificar el historial del equipo. No se guardaron cambios.';

// Zod crea una copia del documento. El historial se valida con sus propios datos,
// sin borrar el trabajo de quienes después dejaron de cursar.
function verificar(datos: unknown): EquipoScrum {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new ErrorScrum(ilegible);
  const equipo = resultado.data;
  for (const [i, s] of equipo.sprints.entries()) {
    const finAnterior = equipo.sprints[i - 1]?.cierre?.fecha;
    if (s.numero !== i + 1 || s.desde > s.hasta || (i && (!finAnterior || s.desde < finAnterior)) ||
        (s.cierre && s.cierre.fecha < s.desde) || new Set(s.tareas.map(t => t.id)).size !== s.tareas.length)
      throw new ErrorScrum(ilegible);
    for (const t of s.tareas) validarTarea(t);
    for (const [j, d] of s.dailies.entries()) {
      if (d.fecha < s.desde || d.fecha > s.hasta || (s.cierre && d.fecha > s.cierre.fecha) ||
          (j && d.fecha <= s.dailies[j - 1].fecha)) throw new ErrorScrum(ilegible);
    }
  }
  return equipo;
}

export function nuevoEquipo(numero: number): EquipoScrum {
  if (!id.safeParse(numero).success) throw new ErrorScrum('Equipo inválido.');
  return { nombre: 'Equipo ' + numero, sprints: [] };
}

export function leerEquipo(json: string): EquipoScrum {
  if (typeof json !== 'string' || json.length > maxBytes || new TextEncoder().encode(json).length > maxBytes)
    throw new ErrorScrum(ilegible);
  let datos: unknown;
  try { datos = JSON.parse(json); } catch { throw new ErrorScrum(ilegible); }
  return verificar(datos);
}

function siguienteId(equipo: EquipoScrum) {
  let mayor = 0;
  for (const s of equipo.sprints) for (const t of s.tareas) mayor = Math.max(mayor, t.id);
  return mayor + 1;
}

/** Toda fecha de registro proviene del reloj del servidor en Córdoba.
 * ids es la intersección del equipo aprobado con la matrícula actual. */
export function aplicar(
  equipo: EquipoScrum, fd: FormData, ids: number[], hoy: string, limites: { desde: string; hasta: string }
): EquipoScrum {
  const copia = verificar(equipo);
  const accion = leerFormulario(fd);
  const integrantes = new Set(ids);
  if (!ids.length || integrantes.size !== ids.length || !z.array(id).safeParse(ids).success)
    throw new ErrorScrum('No se pudo verificar la matrícula del equipo.');
  if (![hoy, limites.desde, limites.hasta].every(v => dia.safeParse(v).success) ||
      limites.desde > limites.hasta || hoy < limites.desde ||
      (hoy > limites.hasta && accion.operacion !== 'cerrar'))
    throw new ErrorScrum('La fecha está fuera del período del trabajo en grupo.');

  const s = copia.sprints.at(-1);
  if (accion.operacion === 'iniciar' || accion.operacion === 'roles') {
    if (!integrantes.has(accion.lider) || !integrantes.has(accion.referente))
      throw new ErrorScrum('Los roles deben asignarse a integrantes activos del equipo.');
    if (accion.lider === accion.referente && ids.length > 1)
      throw new ErrorScrum('Elegí dos estudiantes distintos para repartir las responsabilidades.');
    copia.nombre = accion.nombre;
  }

  if (accion.operacion === 'iniciar') {
    if (s && !s.cierre) throw new ErrorScrum('Cerrá el sprint actual antes de iniciar otro.');
    const { objetivo, listo, desde, hasta, lider, referente } = accion;
    if (desde < limites.desde || hasta > limites.hasta || hasta < hoy || desde > hasta ||
        (s?.cierre && desde < s.cierre.fecha))
      throw new ErrorScrum('Elegí fechas dentro del período del trabajo y posteriores o iguales al último cierre.');
    const pendientes = (s?.tareas ?? []).filter(t => t.estado !== 'hecha');
    copia.sprints.push({
      numero: copia.sprints.length + 1, objetivo, listo, desde, hasta, lider, referente, dailies: [], cierre: null,
      tareas: pendientes.map(t => ({ ...t, estado: 'pendiente',
        responsable: t.responsable !== null && integrantes.has(t.responsable) ? t.responsable : null }))
    });
  } else {
    if (!s || s.cierre) throw new ErrorScrum('Para hacer cambios necesitás un sprint abierto.');
    if (hoy > s.hasta && accion.operacion !== 'cerrar')
      throw new ErrorScrum('El sprint venció. Registrá la revisión y la retrospectiva para cerrarlo.');
    if (hoy < s.desde && (accion.operacion === 'daily' || accion.operacion === 'cerrar'))
      throw new ErrorScrum('El sprint todavía no comenzó.');
    if (accion.operacion !== 'roles' && accion.operacion !== 'cerrar' &&
        (!integrantes.has(s.lider) || !integrantes.has(s.referente) || (s.lider === s.referente && ids.length > 1)))
      throw new ErrorScrum('Cambió la matrícula. Actualizá los roles del equipo antes de continuar.');

    switch (accion.operacion) {
      case 'roles':
        s.lider = accion.lider;
        s.referente = accion.referente;
        break;
      case 'tarea':
      case 'mover': {
        const anterior = s.tareas.find(t => t.id === accion.id);
        if (!anterior && accion.id !== null) throw new ErrorScrum('La tarea no está en este sprint.');
        const cambio: Tarea = accion.operacion === 'tarea'
          ? { id: accion.id ?? siguienteId(copia), titulo: accion.titulo, responsable: accion.responsable,
              estado: accion.estado, evidencia: accion.evidencia }
          : { ...anterior!, estado: accion.estado, evidencia: accion.evidencia ?? anterior!.evidencia };
        if (cambio.responsable !== null && !integrantes.has(cambio.responsable))
          throw new ErrorScrum('Elegí un responsable de este equipo que siga en la materia.');
        validarTarea(cambio);
        if (anterior) Object.assign(anterior, cambio);
        else {
          if (s.tareas.length >= maxTareas) throw new ErrorScrum('Este sprint ya tiene 200 tareas.');
          s.tareas.push(cambio);
        }
        break;
      }
      case 'daily': {
        const { vocero, logro, proximo, bloqueo } = accion;
        if (!integrantes.has(vocero)) throw new ErrorScrum('Elegí un vocero de este equipo.');
        const registro = { fecha: hoy, vocero, logro, proximo, bloqueo };
        const previo = s.dailies.find(d => d.fecha === hoy);
        if (previo) Object.assign(previo, registro);
        else s.dailies.push(registro);
        break;
      }
      case 'cerrar': {
        const { producto, mantener, mejorar } = accion;
        s.cierre = { producto, mantener, mejorar, fecha: hoy };
        break;
      }
    }
  }
  if (new TextEncoder().encode(JSON.stringify(copia)).length > maxBytes)
    throw new ErrorScrum('El historial alcanzó el límite de almacenamiento para este equipo.');
  return verificar(copia);
}
