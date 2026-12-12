import { env } from '$env/dynamic/private';
import { and, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { nucleosAula as nucleos, notasNucleo as notas } from '../db/schema.js';
import { servicioMoodleDePrueba } from '../moodle/aula-rest.js';
import { leerSumativas } from './sumativas.js';
import { puedeEvaluarCurso } from './authz.js';

const respuesta = z.object({
  itemid:z.number().int().positive(), idnumber:z.string(),
  filas:z.array(z.object({ userid:z.number().int().positive(),
    estado:z.enum(['creada','actualizada','igual','conflicto','bloqueada']) }))
});

export function sincronizacionDisponible(cursoId: number) {
  if (env.LEGAJO_DEMO_PROVEEDOR !== 'blitz-uppcoder' || env.LEGAJO_DEMO_ALOJADA !== '1') return false;
  try { return servicioMoodleDePrueba(env,'MOODLE_AULA_TOKEN').cursoId === cursoId; }
  catch { return false; }
}

// La carga local ya quedó confirmada. Un error remoto nunca revierte una nota del docente.
// La clave permanece aunque se corte la conexión y el reintento vuelve a la misma columna.
export async function publicarNucleo(curso: number, uid: number, ids: number[], id: number, revision: number) {
  if (!sincronizacionDisponible(curso) || !await puedeEvaluarCurso(uid,curso)) return false;
  const api = servicioMoodleDePrueba(env,'MOODLE_AULA_TOKEN');
  const guardado = await db.transaction(async tx => {
    const [c] = await tx.select().from(nucleos).where(and(eq(nucleos.id,id),eq(nucleos.usuarioId,uid),
      eq(nucleos.cursoMoodleId,curso),eq(nucleos.revision,revision))).for('update');
    if (!c || c.tipo === 'moodle') return null;
    const valores = (await tx.select().from(notas).where(and(eq(notas.nucleoId,id),inArray(notas.alumnoId,ids))))
      .filter(f => f.intento !== null);
    if (!valores.length) return null;
    const nombre = 'Alere · ' + (c.tipo === 'oral' ? 'Oral' : 'Evaluación') + ' · ' + c.nucleo + ' · ' + c.anio + ' #' + id;
    const campos: Record<string,string|number> = { courseid:curso,clave:c.clave,nombre };
    valores.forEach((f,i) => {
      const clave = 'notas[' + i + ']';
      campos[clave + '[userid]'] = f.alumnoId;
      campos[clave + '[nota]'] = f.intento!;
      campos[clave + '[anterior]'] = f.enviada ?? -1;
    });
    const resultado = await api.llamar('local_legajonotas_publicar', campos, respuesta);
    if (resultado.idnumber !== 'ALERE-SUM-' + c.clave || (c.itemId && c.itemId !== resultado.itemid))
      throw new Error('Columna inesperada.');
    const estados = new Map(resultado.filas.map(r => [r.userid,r.estado]));
    if (estados.size !== valores.length || resultado.filas.length !== valores.length ||
        valores.some(f => !estados.has(f.alumnoId))) throw new Error('Respuesta incompleta.');
    await tx.update(nucleos).set({itemId:resultado.itemid}).where(eq(nucleos.id,id));
    const correctos = valores.filter(f => ['creada','actualizada','igual'].includes(estados.get(f.alumnoId)!));
    for (const f of correctos)
      await tx.update(notas).set({ enviada:f.intento }).where(and(eq(notas.id,f.id),eq(notas.nucleoId,id)));
    return { item:resultado.itemid, valores, completo:correctos.length === valores.length };
  });
  if (!guardado?.completo) return false;
  const lectura = await leerSumativas(curso, ids, {padronCompleto:true});
  return guardado.valores.every(f=>lectura.porAlumno[f.alumnoId]?.[guardado.item] === f.intento);
}
