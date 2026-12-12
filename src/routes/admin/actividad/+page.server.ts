import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db/index.js';
import { logsAcciones, usuarios } from '$lib/server/db/schema.js';
import { exigirAdmin } from '../acceso.server.js';
import type { PageServerLoad } from './$types';

const acciones = new Map<string, string>([
  ['usuario.crear', 'Creación de cuenta'], ['usuario.roles', 'Cambio de roles'],
  ['usuario.activar', 'Activación de cuenta'], ['usuario.desactivar', 'Desactivación de cuenta'],
  ['usuario.reset_pin', 'Cambio de PIN'], ['usuario.cursos', 'Asignación de cursos'],
  ['aula_oral_guardar', 'Registro del oral'], ['aula_libro_publicar', 'Publicación de Libro en Moodle'],
  ['ficha_apoyo_crear', 'Creación de ficha de apoyos'], ['ficha_apoyo_editar', 'Revisión de ficha de apoyos'],
  ['crear_acta', 'Creación de acta'], ['editar_acta', 'Edición de acta'],
  ['crear_falta', 'Registro de falta'], ['crear_amonestacion', 'Registro de amonestación'],
  ['crear_reincorporacion', 'Registro de reincorporación'], ['gabinete.derivar', 'Derivación a gabinete'],
  ['gabinete.caso.abrir', 'Apertura de caso'], ['gabinete.caso.actualizar', 'Actualización de caso'],
  ['gabinete.estadisticas.csv', 'Exportación de estadísticas'], ['gabinete.informe.caso', 'Informe de caso'],
  ['gabinete.informe.institucional', 'Informe institucional'], ['gabinete.intervencion', 'Intervención de gabinete']
]);

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
  exigirAdmin(locals.usuario, setHeaders);
  // La auditoría muestra la operación y su autor sin revelar los datos de la intervención.
  const filas = await db.select({
    autor: usuarios.nombre, fecha: logsAcciones.createdAt, accion: logsAcciones.accion
  }).from(logsAcciones)
    .leftJoin(usuarios, eq(logsAcciones.usuarioId, usuarios.id))
    .orderBy(desc(logsAcciones.id)).limit(60);
  return { eventos: filas.map(fila => ({
    autor: fila.autor ?? 'Sistema', fecha: fila.fecha,
    titulo: acciones.get(fila.accion) ?? 'Operación registrada'
  })) };
};
