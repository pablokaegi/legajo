import {
  mysqlTable,
  int,
  bigint,
  varchar,
  boolean,
  timestamp,
  decimal,
  text,
  mediumtext,
  tinyint,
  date,
  index,
  uniqueIndex
} from 'drizzle-orm/mysql-core';
import type { ApoyoOral } from '../../aula/oral.js';

// ─── Usuarios ─────────────────────────────────────────────────────────────────
export const usuarios = mysqlTable('usuarios', {
  id: int('id').primaryKey().autoincrement(),
  moodleUserId: int('moodle_user_id'),
  nombre: varchar('nombre', { length: 100 }).notNull(),
  email: varchar('email', { length: 200 }).notNull().unique(),
  telefono: varchar('telefono', { length: 30 }),
  pinHash: varchar('pin_hash', { length: 255 }).notNull(),
  activo: boolean('activo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// ─── Roles ────────────────────────────────────────────────────────────────────
export const roles = mysqlTable('roles', {
  id: int('id').primaryKey().autoincrement(),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  rol: varchar('rol', { length: 20 }).notNull(),
  scope: varchar('scope', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxUsuario: index('idx_roles_usuario').on(t.usuarioId),
  uqRol: uniqueIndex('uq_roles_usuario_rol_scope').on(t.usuarioId, t.rol, t.scope)
}));

// ─── Vínculos de familia ──────────────────────────────────────────────────────
export const vinculosFamilia = mysqlTable('vinculos_familia', {
  id: int('id').primaryKey().autoincrement(),
  padreId: int('padre_id').notNull().references(() => usuarios.id),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  parentesco: varchar('parentesco', { length: 30 }),
  verificado: boolean('verificado').notNull().default(false),
  verificadoPor: int('verificado_por').references(() => usuarios.id),
  verificadoAt: timestamp('verificado_at'),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxPadre: index('idx_vinc_padre').on(t.padreId),
  idxAlumno: index('idx_vinc_alumno').on(t.alumnoMoodleId),
  uqVinculo: uniqueIndex('uq_vinc_padre_alumno').on(t.padreId, t.alumnoMoodleId)
}));

// ─── Sesiones ─────────────────────────────────────────────────────────────────
export const sessions = mysqlTable('sessions', {
  id: varchar('id', { length: 64 }).primaryKey(),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  revokedAt: timestamp('revoked_at'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: varchar('user_agent', { length: 255 })
}, (t) => ({
  idxUsuario: index('idx_sessions_usuario').on(t.usuarioId),
  idxExpires: index('idx_sessions_expires').on(t.expiresAt)
}));

// ─── Observaciones ────────────────────────────────────────────────────────────
export const nucleosAula = mysqlTable('nucleos_aula', {
  id: int('id').primaryKey().autoincrement(),
  clave: varchar('clave', {length:36}).notNull().unique(),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  anio: int('anio').notNull(),
  etapa: tinyint('etapa').notNull(),
  tipo: varchar('tipo', { length: 12 }).$type<'oral'|'evaluacion'|'moodle'>().notNull(),
  nucleo: varchar('nucleo', {length:90}).notNull(),
  fecha: varchar('fecha', {length:10}).notNull(),
  itemId: int('item_id'),
  revision: int('revision').notNull().default(1)
}, t => ({
  unico: uniqueIndex('uq_nucleo_docente').on(t.cursoMoodleId,t.usuarioId,t.anio,t.nucleo),
  origen: uniqueIndex('uq_nucleo_origen').on(t.cursoMoodleId,t.usuarioId,t.anio,t.itemId)
}));

export const notasNucleo = mysqlTable('notas_nucleo', {
  id: int('id').primaryKey().autoincrement(),
  nucleoId: int('nucleo_id').notNull().references(() => nucleosAula.id),
  alumnoId: int('alumno_id').notNull(),
  inicial: tinyint('inicial'),
  r1: tinyint('r1'),
  r2: tinyint('r2'),
  coloquio: tinyint('coloquio'),
  febrero: tinyint('febrero'),
  ausente: boolean('ausente').notNull().default(false),
  referencia: varchar('referencia', {length:24}),
  enviada: tinyint('enviada'),
  intento: tinyint('intento'),
  actualizado: timestamp('actualizado').notNull().defaultNow()
}, t => ({ unica: uniqueIndex('uq_nucleo_alumno').on(t.nucleoId,t.alumnoId) }));

export const clasesAula = mysqlTable('clases_aula', {
  id: int('id').primaryKey().autoincrement(),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  fecha: varchar('fecha', { length: 10 }).notNull(),
  bloque: tinyint('bloque').notNull(),
  activos: varchar('activos', { length: 100 }).notNull(),
  revision: int('revision').notNull().default(1),
  actualizado: timestamp('actualizado').defaultNow().notNull()
}, t => ({
  unica: uniqueIndex('uq_aula_clase').on(t.cursoMoodleId, t.usuarioId, t.fecha, t.bloque)
}));

export const criteriosAula = mysqlTable('criterios_aula', {
  id: int('id').primaryKey().autoincrement(),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  anio: int('anio').notNull(),
  desde: varchar('desde', { length: 10 }).notNull(),
  hasta: varchar('hasta', { length: 10 }).notNull(),
  peso: tinyint('peso').notNull(),
  items: text('items').notNull(),
  puntuales: boolean('puntuales').notNull().default(false),
  revision: int('revision').notNull().default(1)
}, t => ({
  unico: uniqueIndex('uq_aula_criterios').on(t.cursoMoodleId, t.usuarioId, t.anio)
}));

export const observaciones = mysqlTable('observaciones', {
  id: int('id').primaryKey().autoincrement(),
  claseId: int('clase_id').references(() => clasesAula.id),
  celular: tinyint('celular'),
  llegadaTarde: boolean('llegada_tarde'),
  trabajoAulico: tinyint('trabajo_aulico'),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  alumnoNombre: varchar('alumno_nombre', { length: 200 }).notNull(),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  cursoNombre: varchar('curso_nombre', { length: 200 }).notNull(),
  actitud: tinyint('actitud'),
  tareaCompleta: boolean('tarea_completa'),
  participacion: tinyint('participacion'),
  observacionTexto: varchar('observacion_texto', { length: 500 }),
  fecha: varchar('fecha', { length: 10 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxAlumno: index('idx_obs_alumno').on(t.alumnoMoodleId, t.fecha),
  idxCurso: index('idx_obs_curso').on(t.cursoMoodleId, t.fecha),
  unicaClase: uniqueIndex('uq_clase_alumno').on(t.claseId, t.alumnoMoodleId),
  idxUsuario: index('idx_obs_usuario').on(t.usuarioId, t.fecha)
}));

// ─── Logs de sincronización ───────────────────────────────────────────────────
export const syncLogs = mysqlTable('sync_logs', {
  id: int('id').primaryKey().autoincrement(),
  tipo: varchar('tipo', { length: 50 }).notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  mensaje: varchar('mensaje', { length: 500 }).notNull(),
  payloadJson: text('payload_json'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// ─── Caché de cursos ──────────────────────────────────────────────────────────
export const cacheCursos = mysqlTable('cache_cursos', {
  moodleId: int('moodle_id').primaryKey(),
  nombre: varchar('nombre', { length: 200 }).notNull(),
  shortname: varchar('shortname', { length: 100 }).notNull(),
  dataJson: text('data_json').notNull(),
  cachedAt: timestamp('cached_at').defaultNow().notNull()
});

// ─── Faltas ───────────────────────────────────────────────────────────────────
export const faltas = mysqlTable('faltas', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  fecha: date('fecha', { mode: 'string' }).notNull(),
  tipo: varchar('tipo', { length: 32 }).notNull(), // ausente|retraso|salida_anticipada|otra
  descripcion: text('descripcion'),
  preceptorId: int('preceptor_id').notNull().references(() => usuarios.id),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  cursoNombre: varchar('curso_nombre', { length: 200 }).notNull(),
  estado: varchar('estado', { length: 16 }).notNull().default('registrada'), // registrada|confirmada
  visibilidad: varchar('visibilidad', { length: 16 }).notNull().default('publica'), // publica|interna
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxPreceptor: index('idx_faltas_preceptor').on(t.preceptorId),
  idxCurso: index('idx_faltas_curso').on(t.cursoMoodleId, t.fecha)
}));

// ─── Faltas ↔ Alumnos (M:N) ───────────────────────────────────────────────────
export const faltasAlumnos = mysqlTable('faltas_alumnos', {
  faltaId: bigint('falta_id', { mode: 'number', unsigned: true }).notNull().references(() => faltas.id, { onDelete: 'cascade' }),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  alumnoNombre: varchar('alumno_nombre', { length: 200 }).notNull(),
  nota: text('nota'),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxAlumno: index('idx_faltas_alumnos_alumno').on(t.alumnoMoodleId, t.faltaId)
}));

// ─── Amonestaciones ───────────────────────────────────────────────────────────
export const amonestaciones = mysqlTable('amonestaciones', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  alumnoNombre: varchar('alumno_nombre', { length: 200 }).notNull(),
  fecha: date('fecha', { mode: 'string' }).notNull(),
  gravedad: varchar('gravedad', { length: 8 }).notNull(), // leve|mediana|grave
  motivo: text('motivo').notNull(),
  preceptorId: int('preceptor_id').notNull().references(() => usuarios.id),
  accionesSugeridas: text('acciones_sugeridas'),
  cursoMoodleId: int('curso_moodle_id'),
  cursoNombre: varchar('curso_nombre', { length: 200 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxAlumno: index('idx_amon_alumno').on(t.alumnoMoodleId, t.fecha),
  idxPreceptor: index('idx_amon_preceptor').on(t.preceptorId)
}));

// Un asiento por amonestación. Las constancias no duplican motivos ni guardan imágenes de firmas.
export const firmasLibro = mysqlTable('firmas_libro', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  amonestacionId: bigint('amonestacion_id', { mode: 'number', unsigned: true }).notNull().references(() => amonestaciones.id),
  parte: varchar('parte', { length: 16 }).notNull(),
  registradoPor: int('registrado_por').notNull().references(() => usuarios.id),
  folio: varchar('folio', { length: 60 }),
  huella: varchar('huella', { length: 64 }).notNull(),
  creado: timestamp('creado').defaultNow().notNull()
}, (t) => ({
  unica: uniqueIndex('uq_firma_asiento_parte').on(t.amonestacionId, t.parte)
}));

// ─── Reincorporaciones ────────────────────────────────────────────────────────
export const reincorporaciones = mysqlTable('reincorporaciones', {
  cursoMoodleId: int('curso_moodle_id'),
  resolucion: varchar('resolucion', { length: 200 }),
  autorizadoPor: int('autorizado_por').references(() => usuarios.id),
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  alumnoNombre: varchar('alumno_nombre', { length: 200 }).notNull(),
  fechaReincorporacion: date('fecha_reincorporacion', { mode: 'string' }).notNull(),
  preceptorId: int('preceptor_id').notNull().references(() => usuarios.id),
  observaciones: text('observaciones'),
  documentoUrl: varchar('documento_url', { length: 500 }),
  linkedFaltaId: bigint('linked_falta_id', { mode: 'number', unsigned: true }).references(() => faltas.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxAlumno: index('idx_reinc_alumno').on(t.alumnoMoodleId),
  idxCurso: index('idx_reinc_curso').on(t.cursoMoodleId)
}));

// ─── Actas ────────────────────────────────────────────────────────────────────
export const actas = mysqlTable('actas', {
  cursoMoodleId: int('curso_moodle_id'),
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  fecha: date('fecha', { mode: 'string' }).notNull(),
  titulo: varchar('titulo', { length: 300 }).notNull(),
  resumen: text('resumen').notNull(),
  acuerdos: text('acuerdos'),
  estado: varchar('estado', { length: 16 }).notNull().default('abierta'), // abierta|cerrada
  createdBy: int('created_by').notNull().references(() => usuarios.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => ({ idxCurso: index('idx_actas_curso').on(t.cursoMoodleId) }));

// ─── Actas ↔ Asistentes ───────────────────────────────────────────────────────
export const actasAsistentes = mysqlTable('actas_asistentes', {
  actaId: bigint('acta_id', { mode: 'number', unsigned: true }).notNull().references(() => actas.id, { onDelete: 'cascade' }),
  usuarioId: int('usuario_id').notNull().references(() => usuarios.id),
  rol: varchar('rol', { length: 32 })
});

// ─── Actas ↔ Alumnos ─────────────────────────────────────────────────────────
export const actasAlumnos = mysqlTable('actas_alumnos', {
  actaId: bigint('acta_id', { mode: 'number', unsigned: true }).notNull().references(() => actas.id, { onDelete: 'cascade' }),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  alumnoNombre: varchar('alumno_nombre', { length: 200 }).notNull()
});

// ─── Tareas de actas ─────────────────────────────────────────────────────────
export const actasTareas = mysqlTable('actas_tareas', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  actaId: bigint('acta_id', { mode: 'number', unsigned: true }).notNull().references(() => actas.id, { onDelete: 'cascade' }),
  descripcion: text('descripcion').notNull(),
  responsableId: int('responsable_id').references(() => usuarios.id, { onDelete: 'set null' }),
  dueDate: date('due_date', { mode: 'string' }),
  estado: varchar('estado', { length: 16 }).notNull().default('pendiente'), // pendiente|en_progreso|completada
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// ─── Versiones de actas ───────────────────────────────────────────────────────
export const actasVersiones = mysqlTable('actas_versiones', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  actaId: bigint('acta_id', { mode: 'number', unsigned: true }).notNull().references(() => actas.id, { onDelete: 'cascade' }),
  resumen: text('resumen').notNull(),
  acuerdos: text('acuerdos'),
  editadoPor: int('editado_por').notNull().references(() => usuarios.id),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxVersiones: index('idx_actas_versiones').on(t.actaId, t.createdAt)
}));

// ─── Auditoría de acciones ────────────────────────────────────────────────────
export const logsAcciones = mysqlTable('logs_acciones', {
  id: bigint('id', { mode: 'number', unsigned: true }).primaryKey().autoincrement(),
  usuarioId: int('usuario_id').references(() => usuarios.id),
  accion: varchar('accion', { length: 50 }).notNull(),
  tablaDestino: varchar('tabla_destino', { length: 50 }),
  idDestino: varchar('id_destino', { length: 50 }),
  payloadJson: text('payload_json'),
  ip: varchar('ip', { length: 45 }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxUsuario: index('idx_logs_usuario').on(t.usuarioId, t.createdAt),
  idxTabla: index('idx_logs_tabla').on(t.tablaDestino, t.idDestino)
}));

// ─── Jobs (operaciones bulk async) ───────────────────────────────────────────
export const jobs = mysqlTable('jobs', {
  id: varchar('id', { length: 36 }).primaryKey(),
  tipo: varchar('tipo', { length: 50 }).notNull(),
  estado: varchar('estado', { length: 16 }).notNull().default('pendiente'), // pendiente|procesando|completado|error
  payloadJson: text('payload_json'),
  resultadoJson: text('resultado_json'),
  usuarioId: int('usuario_id').references(() => usuarios.id),
  total: int('total').notNull().default(0),
  procesados: int('procesados').notNull().default(0),
  errores: int('errores').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxUsuario: index('idx_jobs_usuario').on(t.usuarioId, t.createdAt)
}));

// ─── Efemérides / Actos escolares ────────────────────────────────────────────
export const efemerides = mysqlTable('efemerides', {
  id:                  int('id').primaryKey().autoincrement(),
  fecha:               date('fecha', { mode: 'string' }).notNull(),
  titulo:              varchar('titulo', { length: 200 }).notNull(),
  descripcion:         text('descripcion'),
  cursosResponsables:  text('cursos_responsables'),  // JSON: [{cursoId,cursoNombre}]
  docenteResponsable:  varchar('docente_responsable', { length: 200 }),
  estado:              varchar('estado', { length: 20 }).notNull().default('planificado'), // planificado|realizado|cancelado
  notas:               text('notas'),
  createdBy:           int('created_by').notNull().references(() => usuarios.id),
  createdAt:           timestamp('created_at').defaultNow().notNull(),
  updatedAt:           timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxFecha: index('idx_efem_fecha').on(t.fecha)
}));

// ─── Salidas / Viajes didácticos ──────────────────────────────────────────────
export const salidas = mysqlTable('salidas', {
  cursoMoodleId:       int('curso_moodle_id'),
  id:                  int('id').primaryKey().autoincrement(),
  titulo:              varchar('titulo', { length: 200 }).notNull(),
  fecha:               date('fecha', { mode: 'string' }).notNull(),
  destino:             varchar('destino', { length: 300 }).notNull(),
  descripcion:         text('descripcion'),
  responsableNombre:   varchar('responsable_nombre', { length: 200 }).notNull(),
  cursoNombre:         varchar('curso_nombre', { length: 200 }).notNull(),
  cantidadAlumnos:     int('cantidad_alumnos'),
  costoEstimado:       varchar('costo_estimado', { length: 50 }),
  estado:              varchar('estado', { length: 20 }).notNull().default('borrador'), // borrador|aprobado|realizado|cancelado
  uploadToken:         varchar('upload_token', { length: 36 }).notNull(),
  documentoPath:       varchar('documento_path', { length: 500 }),
  documentoNombre:     varchar('documento_nombre', { length: 200 }),
  documentoSubidoAt:   timestamp('documento_subido_at'),
  notas:               text('notas'),
  createdBy:           int('created_by').notNull().references(() => usuarios.id),
  createdAt:           timestamp('created_at').defaultNow().notNull(),
  updatedAt:           timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxFecha:  index('idx_salidas_fecha').on(t.fecha),
  idxCurso:  index('idx_salidas_curso').on(t.cursoMoodleId),
  uqToken:   uniqueIndex('uq_salidas_token').on(t.uploadToken)
}));

// ─── Autorizaciones de salidas (por alumno) ───────────────────────────────────
export const salidasAutorizaciones = mysqlTable('salidas_autorizaciones', {
  id:                  int('id').primaryKey().autoincrement(),
  salidaId:            int('salida_id').notNull().references(() => salidas.id, { onDelete: 'cascade' }),
  alumnoMoodleId:      int('alumno_moodle_id').notNull(),
  alumnoNombre:        varchar('alumno_nombre', { length: 200 }).notNull(),
  uploadToken:         varchar('upload_token', { length: 36 }).notNull(),
  documentoPath:       varchar('documento_path', { length: 500 }),
  documentoNombre:     varchar('documento_nombre', { length: 200 }),
  documentoSubidoAt:   timestamp('documento_subido_at'),
  createdAt:           timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxSalida:   index('idx_salidaaut_salida').on(t.salidaId),
  idxAlumno:   index('idx_salidaaut_alumno').on(t.alumnoMoodleId),
  uqToken:     uniqueIndex('uq_salidaaut_token').on(t.uploadToken),
  uqSalidaAl:  uniqueIndex('uq_salidaaut_salida_alumno').on(t.salidaId, t.alumnoMoodleId)
}));

// ─── Agrupamientos / Sociograma ───────────────────────────────────────────────
// Una sesión = una ronda de sociograma sobre un curso. Los alumnos votan
// (cada uno califica a N compañeros asignados al azar y puede bloquear a 1).
export const divisionesAula = mysqlTable('divisiones_aula', {
  id: int('id').primaryKey().autoincrement(),
  nombre: varchar('nombre', { length: 100 }).notNull().unique(),
  cursoBaseId: int('curso_base_id').notNull().unique()
});

export const materiasDivision = mysqlTable('materias_division', {
  cursoMoodleId: int('curso_moodle_id').primaryKey(),
  divisionId: int('division_id').notNull().references(() => divisionesAula.id)
});

export const agrupamientoSesiones = mysqlTable('agrupamiento_sesiones', {
  tipo: varchar('tipo', { length: 12 }).$type<'bancos'|'trabajo'|'legado'>().notNull().default('legado'),
  divisionId: int('division_id').references(() => divisionesAula.id),
  criterio: varchar('criterio', { length: 14 }).$type<'azar'|'desempeno'|'afinidad'>().notNull().default('afinidad'),
  tamano: int('tamano').notNull().default(2),
  hasta: varchar('hasta', { length: 10 }),
  finalizado: boolean('finalizado').notNull().default(false),
  grupoId: int('grupo_id'),
  semilla: varchar('semilla', { length: 64 }),
  padronJson: text('padron_json'),
  id:              int('id').primaryKey().autoincrement(),
  cursoMoodleId:   int('curso_moodle_id').notNull(),
  cursoNombre:     varchar('curso_nombre', { length: 200 }).notNull(),
  titulo:          varchar('titulo', { length: 200 }).notNull(),
  fecha:           date('fecha', { mode: 'string' }).notNull(), // 'YYYY-MM-DD' (los forms y la vista usan string)
  estado:          varchar('estado', { length: 16 }).notNull().default('abierta'), // abierta|cerrada
  cantidadEvaluar: int('cantidad_evaluar').notNull().default(5), // nominación: máximo de elecciones
  votoToken:       varchar('voto_token', { length: 36 }),  // link público opcional para votar desde el celular
  notas:           text('notas'),
  modoVoto:        varchar('modo_voto', { length: 16 }).notNull().default('calificacion'), // nominacion|calificacion
  permiteBloqueo:  boolean('permite_bloqueo').notNull().default(true),
  prediccionJson:  text('prediccion_json'),                 // predicción del docente (sintonía)
  createdBy:       int('created_by').notNull().references(() => usuarios.id),
  createdAt:       timestamp('created_at').defaultNow().notNull(),
  updatedAt:       timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxCurso: index('idx_agrup_sesion_curso').on(t.cursoMoodleId),
  idxFecha: index('idx_agrup_sesion_fecha').on(t.fecha),
  uqToken:  uniqueIndex('uq_agrup_sesion_token').on(t.votoToken)
}));

// ─── Agrupamientos ↔ Votos (uno por alumno votante) ──────────────────────────
export const agrupamientoVotos = mysqlTable('agrupamiento_votos', {
  id:                int('id').primaryKey().autoincrement(),
  sesionId:          int('sesion_id').notNull().references(() => agrupamientoSesiones.id, { onDelete: 'cascade' }),
  votanteMoodleId:   int('votante_moodle_id').notNull(),
  votanteNombre:     varchar('votante_nombre', { length: 200 }).notNull(),
  calificaciones:    text('calificaciones').notNull(),  // JSON: [{ id, nombre, puntaje }]
  bloqueadoMoodleId: int('bloqueado_moodle_id'),
  bloqueadoNombre:   varchar('bloqueado_nombre', { length: 200 }),
  createdAt:         timestamp('created_at').defaultNow().notNull(),
  updatedAt:         timestamp('updated_at').defaultNow().notNull()
}, (t) => ({
  idxSesion:  index('idx_agrup_voto_sesion').on(t.sesionId),
  uqVotante:  uniqueIndex('uq_agrup_voto_sesion_votante').on(t.sesionId, t.votanteMoodleId)
}));

// ─── Agrupamientos ↔ Grupos guardados ────────────────────────────────────────
// Una agrupación generada o editada manualmente, persistida para consultarla.
export const agrupamientoGrupos = mysqlTable('agrupamiento_grupos', {
  id:          int('id').primaryKey().autoincrement(),
  sesionId:    int('sesion_id').notNull().references(() => agrupamientoSesiones.id, { onDelete: 'cascade' }),
  nombre:      varchar('nombre', { length: 200 }).notNull(),
  modo:        varchar('modo', { length: 20 }).notNull(), // afinidad|rendimiento|heterogeneo|aleatorio|manual
  gruposJson:  text('grupos_json').notNull(),             // JSON: [[{id,nombre,rol?}, ...], ...]
  metaJson:    text('meta_json'),                         // JSON: roles, ubicación, tutorías
  evaluacion:  varchar('evaluacion', { length: 16 }),     // funciono|regular|no_funciono
  evaluacionNota: text('evaluacion_nota'),
  evaluadoAt:  timestamp('evaluado_at'),
  createdAt:   timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxSesion: index('idx_agrup_grupos_sesion').on(t.sesionId)
}));

// ─── Gabinete psicopedagógico: casos ─────────────────────────────────────────
// Solo los ve el rol "gabinete" y admin. Docentes/preceptores pueden DERIVAR
// (crear un caso en estado "derivado") pero no leerlos.
// Cada fila se refiere al número original del equipo, incluso si cambia la matrícula.
// La pizarra lee exclusivamente las columnas de roles, nunca el contenido del tablero.
export const scrumEquipos = mysqlTable('scrum_equipos', {
  id: int('id').primaryKey().autoincrement(),
  grupoId: int('grupo_id').notNull().references(() => agrupamientoGrupos.id),
  equipo: int('equipo').notNull(),
  revision: int('revision').notNull(),
  contenido: mediumtext('contenido').notNull(),
  nombre: varchar('nombre', {length: 50}).notNull(),
  lider: int('lider'),
  referente: int('referente'),
  desde: varchar('desde', {length:10}),
  hasta: varchar('hasta', {length:10}),
  actualizadoPor: int('actualizado_por').notNull().references(() => usuarios.id),
  actualizado: timestamp('actualizado').notNull().defaultNow()
}, t=>[uniqueIndex('uq_scrum_equipo').on(t.grupoId,t.equipo)]);

export const agrupamientoEncuestas = mysqlTable('agrupamiento_encuestas', {
  id: int('id').primaryKey().autoincrement(),
  grupoId: int('grupo_id').notNull().references(() => agrupamientoGrupos.id),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  tokenHash: varchar('token_hash', { length: 64 }).unique(),
  venceAt: timestamp('vence_at').notNull(),
  creadoAt: timestamp('creado_at').defaultNow().notNull(),
  respuesta: varchar('respuesta', { length: 16 }),
  comentario: text('comentario'),
  respondidoAt: timestamp('respondido_at')
}, t => [uniqueIndex('uq_encuesta_grupo_alumno').on(t.grupoId, t.alumnoMoodleId)]);

export const gabineteCasos = mysqlTable('gabinete_casos', {
  id:              int('id').primaryKey().autoincrement(),
  alumnoMoodleId:  int('alumno_moodle_id').notNull(),
  alumnoNombre:    varchar('alumno_nombre', { length: 200 }).notNull(),
  cursoMoodleId:   int('curso_moodle_id'),
  cursoNombre:     varchar('curso_nombre', { length: 200 }),
  estado:          varchar('estado', { length: 20 }).notNull().default('derivado'), // derivado|evaluacion|intervencion|seguimiento|cerrado
  nivel:           tinyint('nivel').notNull().default(2),                             // 1|2|3 (niveles de apoyo)
  motivo:          text('motivo').notNull(),
  categoriasJson:  text('categorias_json'),                                           // JSON: ids de gabinete/categorias.ts
  fortalezas:      text('fortalezas'),
  origen:          varchar('origen', { length: 16 }).notNull().default('derivacion'), // derivacion|alerta|gabinete
  derivadoPor:     int('derivado_por').notNull().references(() => usuarios.id),
  responsableId:   int('responsable_id').references(() => usuarios.id),
  proximaRevision: date('proxima_revision', { mode: 'string' }),
  createdAt:       timestamp('created_at').defaultNow().notNull(),
  updatedAt:       timestamp('updated_at').defaultNow().notNull(),
  cerradoAt:       timestamp('cerrado_at')
}, (t) => ({
  idxAlumno: index('idx_gab_caso_alumno').on(t.alumnoMoodleId),
  idxEstado: index('idx_gab_caso_estado').on(t.estado)
}));

// Registro del caso: entrevistas, planes, check-ins, reuniones, derivaciones externas.
export const gabineteIntervenciones = mysqlTable('gabinete_intervenciones', {
  id:          int('id').primaryKey().autoincrement(),
  casoId:      int('caso_id').notNull().references(() => gabineteCasos.id, { onDelete: 'cascade' }),
  tipo:        varchar('tipo', { length: 24 }).notNull(),
  fecha:       date('fecha', { mode: 'string' }).notNull(),
  descripcion: text('descripcion').notNull(),
  acuerdos:    text('acuerdos'),
  visibleFamilia: boolean('visible_familia').notNull().default(false), // entra en el informe a la familia
  autorId:     int('autor_id').notNull().references(() => usuarios.id),
  createdAt:   timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxCaso: index('idx_gab_int_caso').on(t.casoId)
}));

// ─── Aula: planos de ubicación por curso ─────────────────────────────────────
export const aulaPlanos = mysqlTable('aula_planos', {
  id:            int('id').primaryKey().autoincrement(),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  cursoNombre:   varchar('curso_nombre', { length: 200 }).notNull(),
  nombre:        varchar('nombre', { length: 200 }).notNull(),
  columnas:      tinyint('columnas').notNull().default(3),
  bancosJson:    text('bancos_json').notNull(),   // JSON: [[{id,nombre}, ...], ...] en orden de lectura
  origen:        varchar('origen', { length: 16 }).notNull().default('manual'), // inclusiva|aleatorio|alfabetico|manual
  sesionId:      int('sesion_id'),
  vigente:       boolean('vigente').notNull().default(false),
  createdBy:     int('created_by').notNull().references(() => usuarios.id),
  createdAt:     timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  idxCurso: index('idx_aula_plano_curso').on(t.cursoMoodleId)
}));

// ─── Tipos ────────────────────────────────────────────────────────────────────
export type Usuario = typeof usuarios.$inferSelect;
export type NuevoUsuario = typeof usuarios.$inferInsert;
export type Rol = typeof roles.$inferSelect;
export type NuevoRol = typeof roles.$inferInsert;
export type VinculoFamilia = typeof vinculosFamilia.$inferSelect;
export type Sesion = typeof sessions.$inferSelect;
export type Observacion = typeof observaciones.$inferSelect;
export type NuevaObservacion = typeof observaciones.$inferInsert;
export type SyncLog = typeof syncLogs.$inferSelect;
export type Falta = typeof faltas.$inferSelect;
export type NuevaFalta = typeof faltas.$inferInsert;
export type FaltaAlumno = typeof faltasAlumnos.$inferSelect;
export type Amonestacion = typeof amonestaciones.$inferSelect;
export type NuevaAmonestacion = typeof amonestaciones.$inferInsert;
export type Reincorporacion = typeof reincorporaciones.$inferSelect;
export type NuevaReincorporacion = typeof reincorporaciones.$inferInsert;
export type Acta = typeof actas.$inferSelect;
export type NuevaActa = typeof actas.$inferInsert;
export type ActaTarea = typeof actasTareas.$inferSelect;
export type LogAccion = typeof logsAcciones.$inferSelect;
export type Job = typeof jobs.$inferSelect;

export type Efemeride = typeof efemerides.$inferSelect;
export type NuevaEfemeride = typeof efemerides.$inferInsert;
export type Salida = typeof salidas.$inferSelect;
export type NuevaSalida = typeof salidas.$inferInsert;
export type SalidaAutorizacion = typeof salidasAutorizaciones.$inferSelect;
export type NuevaSalidaAutorizacion = typeof salidasAutorizaciones.$inferInsert;
export type AgrupamientoSesion = typeof agrupamientoSesiones.$inferSelect;
export type NuevaAgrupamientoSesion = typeof agrupamientoSesiones.$inferInsert;
export type AgrupamientoVoto = typeof agrupamientoVotos.$inferSelect;
export type NuevoAgrupamientoVoto = typeof agrupamientoVotos.$inferInsert;
export type AgrupamientoGrupo = typeof agrupamientoGrupos.$inferSelect;
export type NuevoAgrupamientoGrupo = typeof agrupamientoGrupos.$inferInsert;
export type EstadoAgrupamiento = 'abierta' | 'cerrada';
export type ModoAgrupacion = 'afinidad' | 'rendimiento' | 'heterogeneo' | 'aleatorio' | 'manual';

export const aulaOrales = mysqlTable('aula_orales', {
  id: int('id').primaryKey().autoincrement(),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  tareaMoodleId: int('tarea_moodle_id').notNull(),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  autorId: int('autor_id').notNull().references(() => usuarios.id),
  revision: int('revision').notNull().default(1),
  versionRubrica: tinyint('version_rubrica').notNull().default(1),
  apoyo: varchar('apoyo', { length: 24 }).$type<ApoyoOral>(),
  estado: varchar('estado', { length: 16 }).$type<'evaluado' | 'ausente' | 'sin_observar'>().notNull(),
  caudales: tinyint('caudales'),
  unidades: tinyint('unidades'),
  justificacion: tinyint('justificacion'),
  devolucion: varchar('devolucion', { length: 500 }).notNull().default(''),
  actualizadoAt: timestamp('actualizado_at').defaultNow().onUpdateNow().notNull()
}, (t) => ({
  unica: uniqueIndex('uq_aula_oral_destino').on(t.cursoMoodleId, t.tareaMoodleId, t.alumnoMoodleId)
}));

export const aulaPublicaciones = mysqlTable('aula_publicaciones', {
  id: int('id').primaryKey().autoincrement(),
  oralId: int('oral_id').notNull().references(() => aulaOrales.id),
  revision: int('revision').notNull(),
  autorId: int('autor_id').notNull().references(() => usuarios.id),
  nota: decimal('nota', { precision: 4, scale: 2 }).notNull(),
  devolucion: varchar('devolucion', { length: 500 }).notNull(),
  estado: varchar('estado', { length: 16 }).$type<'pendiente' | 'enviando' | 'verificado' | 'error' | 'conflicto'>().notNull().default('pendiente'),
  intentos: int('intentos').notNull().default(0),
  intentoMoodle: int('intento_moodle'),
  idProceso: varchar('id_proceso', { length: 36 }),
  procesandoDesde: timestamp('procesando_desde'),
  verificadoAt: timestamp('verificado_at'),
  ultimoError: varchar('ultimo_error', { length: 200 }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (t) => ({
  unica: uniqueIndex('uq_aula_publicacion_revision').on(t.oralId, t.revision)
}));

export const fichasApoyo = mysqlTable('fichas_apoyo', {
  id: int('id').primaryKey().autoincrement(),
  cursoMoodleId: int('curso_moodle_id').notNull(),
  alumnoMoodleId: int('alumno_moodle_id').notNull(),
  version: int('version').notNull().default(1),
  barrera: varchar('barrera', { length: 500 }).notNull(),
  ajuste: varchar('ajuste', { length: 500 }).notNull(),
  responsable: varchar('responsable', { length: 120 }).notNull(),
  revision: date('fecha_revision', { mode: 'string' }).notNull(),
  ofrecido: varchar('ofrecido', { length: 10 }).$type<'pendiente' | 'si' | 'no'>().notNull().default('pendiente'),
  observacion: varchar('observacion', { length: 500 }).notNull().default(''),
  decision: varchar('decision', { length: 10 }).$type<'pendiente' | 'mantener' | 'ajustar' | 'cerrar'>().notNull().default('pendiente'),
  autorId: int('autor_id').notNull().references(() => usuarios.id),
  actualizadoAt: timestamp('actualizado_at').defaultNow().onUpdateNow().notNull()
}, (t) => ({
  unica: uniqueIndex('uq_ficha_apoyo_curso_alumno').on(t.cursoMoodleId, t.alumnoMoodleId)
}));

export type RolNombre = 'admin' | 'directivo' | 'preceptor' | 'docente' | 'padre' | 'gabinete';
export type TipoFalta = 'ausente' | 'retraso' | 'salida_anticipada' | 'otra';
export type GravedadAmonestacion = 'leve' | 'mediana' | 'grave';
export type EstadoActa = 'abierta' | 'cerrada';
export type EstadoTarea = 'pendiente' | 'en_progreso' | 'completada';
export type EstadoJob = 'pendiente' | 'procesando' | 'completado' | 'error';
