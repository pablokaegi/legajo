import { randomUUID } from 'node:crypto';
import { and, eq, gte, inArray, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { clasesAula as clases, criteriosAula as criterios, usuarios, nucleosAula as nucleos,
  notasNucleo as notas } from '../db/schema.js';
import { estadoNucleo, inicioDiciembre, instancias, notaDeOrigen, vacia, validarCambio, validarNotas,
  type DatosNucleo, type Notas, type Columna, type FilaNucleo } from '../../aula/nucleos.js';
import type { Sumativas } from './sumativasDatos.js';
import type { accesoAula } from './registroAula.js';

export async function autores(acceso: Awaited<ReturnType<typeof accesoAula>>, anio: number) {
  const { curso, usuarioId, edita, gabinete } = acceso;
  const ids = new Set<number>();
  if (edita) ids.add(usuarioId);
  if (gabinete) {
    const [config, planillas, evaluaciones] = await Promise.all([
      db.select({ id: criterios.usuarioId }).from(criterios)
        .where(and(eq(criterios.cursoMoodleId, curso.id), eq(criterios.anio, anio))),
      db.selectDistinct({ id: clases.usuarioId }).from(clases)
        .where(and(eq(clases.cursoMoodleId, curso.id), gte(clases.fecha, anio + '-01-01'), lte(clases.fecha, anio + '-12-31'))),
      db.selectDistinct({ id: nucleos.usuarioId }).from(nucleos)
        .where(and(eq(nucleos.cursoMoodleId, curso.id), eq(nucleos.anio, anio)))
    ]);
    for (const autor of [...config, ...planillas, ...evaluaciones]) ids.add(autor.id);
  }
  if (!ids.size) return [];
  return db.select({ id: usuarios.id, nombre: usuarios.nombre }).from(usuarios)
    .where(inArray(usuarios.id, [...ids])).orderBy(usuarios.nombre);
}

type Col = typeof nucleos.$inferSelect;
type Fila = typeof notas.$inferSelect;
export class ErrorPlanilla extends Error {}
const recargar = 'Cambió la planilla. Volvé a abrir la columna antes de guardar.';

export function descontarVinculadas(s: Sumativas, columnas: Columna[]) {
  const ids = new Set(columnas.map(c => c.itemId));
  const items = s.items.filter(i => !ids.has(i.id));
  const permitidos = new Set(items.map(i => i.id));
  const porAlumno: Sumativas['porAlumno'] = {};
  for (const [id, filas] of Object.entries(s.porAlumno)) {
    porAlumno[Number(id)] = Object.fromEntries(Object.entries(filas).filter(([k]) => permitidos.has(Number(k))));
  }
  return { items, porAlumno, sinLectura:s.sinLectura };
}

function vista(c: Col, f: Fila | undefined, id: number, s: Sumativas): FilaNucleo {
  const n: Notas = f ? { inicial:f.inicial, r1:f.r1, r2:f.r2, coloquio:f.coloquio, febrero:f.febrero, ausente:f.ausente } : {...vacia};
  const remoto = c.itemId ? s.porAlumno[id]?.[c.itemId] ?? null : null;
  const sinLectura = s.sinLectura.includes(id);
  if (c.tipo === 'moodle') {
    if (remoto === null) {
      const sync = sinLectura ? 'Sin lectura de Moodle' : f?.referencia ? 'Nota de Moodle no disponible' : 'Sin nota en Moodle';
      return { ...vacia, ausente:n.ausente, origen:null, vigente:null, estado:n.ausente ? 'Ausente' : 'Sin nota', sync,
        bloqueada: sinLectura || !!f?.referencia };
    }
    const directa = notaDeOrigen(remoto);
    // Una valoración manual de una fracción pierde vigencia si cambia la actividad original.
    n.inicial = directa ?? (f?.referencia === String(remoto) ? n.inicial : null);
    n.ausente = false;
    if (n.r1 !== null && ((directa !== null && directa >= 7) || (directa === null && n.inicial === null)))
      return { ...vacia, bloqueada:true, origen:remoto, vigente:null, estado:'Revisar historial',
        sync:'Moodle cambió la nota inicial. Se conservó el recuperatorio en Legajo.' };
    const revisar = n.inicial === null || validarNotas(n);
    return { ...n, origen:remoto, ...(revisar ? {vigente:null,estado:'Revisar valoración'} : estadoNucleo(n)),
      sync: directa === null ? 'Moodle · requiere valoración entera' : 'Desde Moodle' };
  }
  const actual = estadoNucleo(n);
  const sync = actual.vigente === null ? '' : !c.itemId ? (f?.intento ? 'Envío pendiente' : 'Solo Legajo')
    : sinLectura ? 'Sin lectura de Moodle' : remoto === actual.vigente ? 'Sincronizada'
    : remoto !== null && remoto !== f?.enviada ? 'Diferencia en Moodle · ' + remoto
    : remoto === null && f?.enviada != null ? 'Revisar Moodle' : 'Envío pendiente';
  return { ...n, ...actual, origen:null, sync };
}

export async function columnasDe(cursoId: number, docente: number, anio: number, ids: number[], s: Sumativas) {
  const lista = await db.select().from(nucleos).where(and(eq(nucleos.usuarioId,docente),
    eq(nucleos.cursoMoodleId,cursoId),eq(nucleos.anio,anio))).orderBy(nucleos.etapa,nucleos.fecha,nucleos.id);
  if (!lista.length) return [];
  const filas = await db.select().from(notas).where(and(inArray(notas.nucleoId,lista.map(c=>c.id)),inArray(notas.alumnoId,ids)));
  const previas = new Map(filas.map(f=>[f.nucleoId+'/'+f.alumnoId,f]));
  return lista.map((c): Columna => ({
    id:c.id,tipo:c.tipo,nucleo:c.nucleo,etapa:c.etapa,fecha:c.fecha,revision:c.revision,itemId:c.itemId,
    filas:Object.fromEntries(ids.map(id => [id,vista(c,previas.get(c.id+'/'+id),id,s)]))
  }));
}

export async function guardarNucleo(cursoId: number, d: DatosNucleo, s: Sumativas, hoy: string) {
  return db.transaction(async tx => {
    const [previa] = d.id ? await tx.select().from(nucleos).where(and(eq(nucleos.id,d.id),
      eq(nucleos.usuarioId,d.docente),eq(nucleos.cursoMoodleId,cursoId),eq(nucleos.anio,d.anio))).for('update') : [];
    if ((d.id && !previa) || (previa?.revision ?? 0) !== d.revision) throw new ErrorPlanilla(recargar);
    if (previa && (previa.nucleo !== d.nucleo || previa.tipo !== d.tipo || previa.etapa !== d.etapa ||
        previa.fecha !== d.fecha || (d.tipo === 'moodle' && previa.itemId !== d.itemId))) throw new ErrorPlanilla(recargar);
    if (d.tipo === 'moodle' && !s.items.some(i => i.id === d.itemId))
      throw new ErrorPlanilla('La actividad de Moodle no tiene notas disponibles para esta matrícula.');
    if (d.tipo === 'moodle' && s.sinLectura.length)
      throw new ErrorPlanilla('No se pudo consultar toda la actividad en Moodle. Reintentá antes de modificar el núcleo.');
    const revision = d.revision + 1;
    const id = previa?.id ?? (await tx.insert(nucleos).values({
      clave:randomUUID(), cursoMoodleId:cursoId,usuarioId:d.docente,anio:d.anio,etapa:d.etapa,tipo:d.tipo,
      nucleo:d.nucleo,fecha:d.fecha,itemId:d.itemId,revision
    }))[0].insertId;
    const guardadas = previa ? await tx.select().from(notas).where(eq(notas.nucleoId,id)).for('update') : [];
    const porId = new Map(guardadas.map(f=>[f.alumnoId,f]));
    const rows: (typeof notas.$inferInsert)[] = [];
    for (const { id: alumnoId, origen, ...f } of d.filas) {
      const ant = porId.get(alumnoId);
      const remoto = d.itemId ? s.porAlumno[alumnoId]?.[d.itemId] ?? null : null;
      if (d.tipo === 'moodle') {
        if (previa && origen !== remoto) throw new ErrorPlanilla('Cambió una nota de Moodle. Recargá para revisar la nueva evidencia.');
        const directa = notaDeOrigen(remoto);
        if (!previa) {
          if (instancias.some(k => f[k] !== null) || f.ausente) throw new ErrorPlanilla('Primero vinculá la actividad de Moodle.');
          f.inicial = directa;
        } else if ((remoto === null && ant?.referencia) || (ant?.r1 != null &&
            (directa !== null ? directa >= 7 : ant.referencia !== String(remoto)))) {
          if (f.ausente || instancias.some(k=>f[k]!==null)) throw new ErrorPlanilla('Una nota de Moodle ya no está disponible.');
          continue;
        } else if ((directa !== null && f.inicial !== directa) || (remoto === null && f.inicial !== null) ||
            (remoto !== null && f.ausente)) throw new ErrorPlanilla('Revisá la nota de origen en Moodle y actualizá la página.');
      }
      const problema = validarCambio(ant ?? vacia, f, d.confirmaColoquio);
      if (problema) throw new ErrorPlanilla(problema);
      if (f.coloquio !== null && hoy < inicioDiciembre(d.anio)) throw new ErrorPlanilla('Todavía no comenzó el turno de diciembre de este ciclo.');
      if (f.febrero !== null && hoy < (d.anio + 1) + '-02-01') throw new ErrorPlanilla('El turno de febrero corresponde al año siguiente.');
      const vigente = estadoNucleo(f).vigente;
      rows.push({ ...f, alumnoId,nucleoId:id,referencia: remoto === null ? null : String(remoto),
        intento: d.enviar ? vigente : ant?.intento ?? null, actualizado:new Date() });
    }
    if (previa) await tx.update(nucleos).set({revision}).where(eq(nucleos.id,id));
    if (rows.length) await tx.insert(notas).values(rows).onDuplicateKeyUpdate({ set:{
      inicial:sql`VALUES(inicial)`, r1:sql`VALUES(r1)`, r2:sql`VALUES(r2)`, coloquio:sql`VALUES(coloquio)`,
      febrero:sql`VALUES(febrero)`, ausente:sql`VALUES(ausente)`, referencia:sql`VALUES(referencia)`,
      intento:sql`VALUES(intento)`, actualizado:sql`VALUES(actualizado)`
    } });
    return {id,revision};
  });
}
