import { _ as __exportAll } from './chunk-BBx_TEkp.js';
import { b as private_env } from './shared-server-9-2j12mp.js';
import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { mysqlTable, timestamp, boolean, varchar, int, index, uniqueIndex, text, bigint, date, mediumtext, tinyint, decimal } from 'drizzle-orm/mysql-core';
import { resolve } from 'node:path';
import fs from 'node:fs';

//#region src/lib/server/db/schema.ts
var schema_exports = /* @__PURE__ */ __exportAll({
	actas: () => actas,
	actasAlumnos: () => actasAlumnos,
	actasAsistentes: () => actasAsistentes,
	actasTareas: () => actasTareas,
	actasVersiones: () => actasVersiones,
	agrupamientoEncuestas: () => agrupamientoEncuestas,
	agrupamientoGrupos: () => agrupamientoGrupos,
	agrupamientoSesiones: () => agrupamientoSesiones,
	agrupamientoVotos: () => agrupamientoVotos,
	amonestaciones: () => amonestaciones,
	aulaOrales: () => aulaOrales,
	aulaPlanos: () => aulaPlanos,
	aulaPublicaciones: () => aulaPublicaciones,
	cacheCursos: () => cacheCursos,
	clasesAula: () => clasesAula,
	criteriosAula: () => criteriosAula,
	divisionesAula: () => divisionesAula,
	efemerides: () => efemerides,
	faltas: () => faltas,
	faltasAlumnos: () => faltasAlumnos,
	fichasApoyo: () => fichasApoyo,
	firmasLibro: () => firmasLibro,
	gabineteCasos: () => gabineteCasos,
	gabineteIntervenciones: () => gabineteIntervenciones,
	jobs: () => jobs,
	logsAcciones: () => logsAcciones,
	materiasDivision: () => materiasDivision,
	notasNucleo: () => notasNucleo,
	nucleosAula: () => nucleosAula,
	observaciones: () => observaciones,
	reincorporaciones: () => reincorporaciones,
	roles: () => roles,
	salidas: () => salidas,
	salidasAutorizaciones: () => salidasAutorizaciones,
	scrumEquipos: () => scrumEquipos,
	sessions: () => sessions,
	syncLogs: () => syncLogs,
	usuarios: () => usuarios,
	vinculosFamilia: () => vinculosFamilia
});
var usuarios = mysqlTable("usuarios", {
	id: int("id").primaryKey().autoincrement(),
	moodleUserId: int("moodle_user_id"),
	nombre: varchar("nombre", { length: 100 }).notNull(),
	email: varchar("email", { length: 200 }).notNull().unique(),
	telefono: varchar("telefono", { length: 30 }),
	pinHash: varchar("pin_hash", { length: 255 }).notNull(),
	activo: boolean("activo").notNull().default(true),
	createdAt: timestamp("created_at").defaultNow().notNull()
});
var roles = mysqlTable("roles", {
	id: int("id").primaryKey().autoincrement(),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	rol: varchar("rol", { length: 20 }).notNull(),
	scope: varchar("scope", { length: 50 }),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxUsuario: index("idx_roles_usuario").on(t.usuarioId),
	uqRol: uniqueIndex("uq_roles_usuario_rol_scope").on(t.usuarioId, t.rol, t.scope)
}));
var vinculosFamilia = mysqlTable("vinculos_familia", {
	id: int("id").primaryKey().autoincrement(),
	padreId: int("padre_id").notNull().references(() => usuarios.id),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	parentesco: varchar("parentesco", { length: 30 }),
	verificado: boolean("verificado").notNull().default(false),
	verificadoPor: int("verificado_por").references(() => usuarios.id),
	verificadoAt: timestamp("verificado_at"),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxPadre: index("idx_vinc_padre").on(t.padreId),
	idxAlumno: index("idx_vinc_alumno").on(t.alumnoMoodleId),
	uqVinculo: uniqueIndex("uq_vinc_padre_alumno").on(t.padreId, t.alumnoMoodleId)
}));
var sessions = mysqlTable("sessions", {
	id: varchar("id", { length: 64 }).primaryKey(),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	revokedAt: timestamp("revoked_at"),
	ipAddress: varchar("ip_address", { length: 45 }),
	userAgent: varchar("user_agent", { length: 255 })
}, (t) => ({
	idxUsuario: index("idx_sessions_usuario").on(t.usuarioId),
	idxExpires: index("idx_sessions_expires").on(t.expiresAt)
}));
var nucleosAula = mysqlTable("nucleos_aula", {
	id: int("id").primaryKey().autoincrement(),
	clave: varchar("clave", { length: 36 }).notNull().unique(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	anio: int("anio").notNull(),
	etapa: tinyint("etapa").notNull(),
	tipo: varchar("tipo", { length: 12 }).$type().notNull(),
	nucleo: varchar("nucleo", { length: 90 }).notNull(),
	fecha: varchar("fecha", { length: 10 }).notNull(),
	itemId: int("item_id"),
	revision: int("revision").notNull().default(1)
}, (t) => ({
	unico: uniqueIndex("uq_nucleo_docente").on(t.cursoMoodleId, t.usuarioId, t.anio, t.nucleo),
	origen: uniqueIndex("uq_nucleo_origen").on(t.cursoMoodleId, t.usuarioId, t.anio, t.itemId)
}));
var notasNucleo = mysqlTable("notas_nucleo", {
	id: int("id").primaryKey().autoincrement(),
	nucleoId: int("nucleo_id").notNull().references(() => nucleosAula.id),
	alumnoId: int("alumno_id").notNull(),
	inicial: tinyint("inicial"),
	r1: tinyint("r1"),
	r2: tinyint("r2"),
	coloquio: tinyint("coloquio"),
	febrero: tinyint("febrero"),
	ausente: boolean("ausente").notNull().default(false),
	referencia: varchar("referencia", { length: 24 }),
	enviada: tinyint("enviada"),
	intento: tinyint("intento"),
	actualizado: timestamp("actualizado").notNull().defaultNow()
}, (t) => ({ unica: uniqueIndex("uq_nucleo_alumno").on(t.nucleoId, t.alumnoId) }));
var clasesAula = mysqlTable("clases_aula", {
	id: int("id").primaryKey().autoincrement(),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	fecha: varchar("fecha", { length: 10 }).notNull(),
	bloque: tinyint("bloque").notNull(),
	activos: varchar("activos", { length: 100 }).notNull(),
	revision: int("revision").notNull().default(1),
	actualizado: timestamp("actualizado").defaultNow().notNull()
}, (t) => ({ unica: uniqueIndex("uq_aula_clase").on(t.cursoMoodleId, t.usuarioId, t.fecha, t.bloque) }));
var criteriosAula = mysqlTable("criterios_aula", {
	id: int("id").primaryKey().autoincrement(),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	anio: int("anio").notNull(),
	desde: varchar("desde", { length: 10 }).notNull(),
	hasta: varchar("hasta", { length: 10 }).notNull(),
	peso: tinyint("peso").notNull(),
	items: text("items").notNull(),
	puntuales: boolean("puntuales").notNull().default(false),
	revision: int("revision").notNull().default(1)
}, (t) => ({ unico: uniqueIndex("uq_aula_criterios").on(t.cursoMoodleId, t.usuarioId, t.anio) }));
var observaciones = mysqlTable("observaciones", {
	id: int("id").primaryKey().autoincrement(),
	claseId: int("clase_id").references(() => clasesAula.id),
	celular: tinyint("celular"),
	llegadaTarde: boolean("llegada_tarde"),
	trabajoAulico: tinyint("trabajo_aulico"),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	cursoNombre: varchar("curso_nombre", { length: 200 }).notNull(),
	actitud: tinyint("actitud"),
	tareaCompleta: boolean("tarea_completa"),
	participacion: tinyint("participacion"),
	observacionTexto: varchar("observacion_texto", { length: 500 }),
	fecha: varchar("fecha", { length: 10 }).notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxAlumno: index("idx_obs_alumno").on(t.alumnoMoodleId, t.fecha),
	idxCurso: index("idx_obs_curso").on(t.cursoMoodleId, t.fecha),
	unicaClase: uniqueIndex("uq_clase_alumno").on(t.claseId, t.alumnoMoodleId),
	idxUsuario: index("idx_obs_usuario").on(t.usuarioId, t.fecha)
}));
var syncLogs = mysqlTable("sync_logs", {
	id: int("id").primaryKey().autoincrement(),
	tipo: varchar("tipo", { length: 50 }).notNull(),
	status: varchar("status", { length: 20 }).notNull(),
	mensaje: varchar("mensaje", { length: 500 }).notNull(),
	payloadJson: text("payload_json"),
	createdAt: timestamp("created_at").defaultNow().notNull()
});
var cacheCursos = mysqlTable("cache_cursos", {
	moodleId: int("moodle_id").primaryKey(),
	nombre: varchar("nombre", { length: 200 }).notNull(),
	shortname: varchar("shortname", { length: 100 }).notNull(),
	dataJson: text("data_json").notNull(),
	cachedAt: timestamp("cached_at").defaultNow().notNull()
});
var faltas = mysqlTable("faltas", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	tipo: varchar("tipo", { length: 32 }).notNull(),
	descripcion: text("descripcion"),
	preceptorId: int("preceptor_id").notNull().references(() => usuarios.id),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	cursoNombre: varchar("curso_nombre", { length: 200 }).notNull(),
	estado: varchar("estado", { length: 16 }).notNull().default("registrada"),
	visibilidad: varchar("visibilidad", { length: 16 }).notNull().default("publica"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({
	idxPreceptor: index("idx_faltas_preceptor").on(t.preceptorId),
	idxCurso: index("idx_faltas_curso").on(t.cursoMoodleId, t.fecha)
}));
var faltasAlumnos = mysqlTable("faltas_alumnos", {
	faltaId: bigint("falta_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => faltas.id, { onDelete: "cascade" }),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	nota: text("nota"),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ idxAlumno: index("idx_faltas_alumnos_alumno").on(t.alumnoMoodleId, t.faltaId) }));
var amonestaciones = mysqlTable("amonestaciones", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	gravedad: varchar("gravedad", { length: 8 }).notNull(),
	motivo: text("motivo").notNull(),
	preceptorId: int("preceptor_id").notNull().references(() => usuarios.id),
	accionesSugeridas: text("acciones_sugeridas"),
	cursoMoodleId: int("curso_moodle_id"),
	cursoNombre: varchar("curso_nombre", { length: 200 }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({
	idxAlumno: index("idx_amon_alumno").on(t.alumnoMoodleId, t.fecha),
	idxPreceptor: index("idx_amon_preceptor").on(t.preceptorId)
}));
var firmasLibro = mysqlTable("firmas_libro", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	amonestacionId: bigint("amonestacion_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => amonestaciones.id),
	parte: varchar("parte", { length: 16 }).notNull(),
	registradoPor: int("registrado_por").notNull().references(() => usuarios.id),
	folio: varchar("folio", { length: 60 }),
	huella: varchar("huella", { length: 64 }).notNull(),
	creado: timestamp("creado").defaultNow().notNull()
}, (t) => ({ unica: uniqueIndex("uq_firma_asiento_parte").on(t.amonestacionId, t.parte) }));
var reincorporaciones = mysqlTable("reincorporaciones", {
	cursoMoodleId: int("curso_moodle_id"),
	resolucion: varchar("resolucion", { length: 200 }),
	autorizadoPor: int("autorizado_por").references(() => usuarios.id),
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	fechaReincorporacion: date("fecha_reincorporacion", { mode: "string" }).notNull(),
	preceptorId: int("preceptor_id").notNull().references(() => usuarios.id),
	observaciones: text("observaciones"),
	documentoUrl: varchar("documento_url", { length: 500 }),
	linkedFaltaId: bigint("linked_falta_id", {
		mode: "number",
		unsigned: true
	}).references(() => faltas.id, { onDelete: "set null" }),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxAlumno: index("idx_reinc_alumno").on(t.alumnoMoodleId),
	idxCurso: index("idx_reinc_curso").on(t.cursoMoodleId)
}));
var actas = mysqlTable("actas", {
	cursoMoodleId: int("curso_moodle_id"),
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	titulo: varchar("titulo", { length: 300 }).notNull(),
	resumen: text("resumen").notNull(),
	acuerdos: text("acuerdos"),
	estado: varchar("estado", { length: 16 }).notNull().default("abierta"),
	createdBy: int("created_by").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({ idxCurso: index("idx_actas_curso").on(t.cursoMoodleId) }));
var actasAsistentes = mysqlTable("actas_asistentes", {
	actaId: bigint("acta_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => actas.id, { onDelete: "cascade" }),
	usuarioId: int("usuario_id").notNull().references(() => usuarios.id),
	rol: varchar("rol", { length: 32 })
});
var actasAlumnos = mysqlTable("actas_alumnos", {
	actaId: bigint("acta_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => actas.id, { onDelete: "cascade" }),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull()
});
var actasTareas = mysqlTable("actas_tareas", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	actaId: bigint("acta_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => actas.id, { onDelete: "cascade" }),
	descripcion: text("descripcion").notNull(),
	responsableId: int("responsable_id").references(() => usuarios.id, { onDelete: "set null" }),
	dueDate: date("due_date", { mode: "string" }),
	estado: varchar("estado", { length: 16 }).notNull().default("pendiente"),
	createdAt: timestamp("created_at").defaultNow().notNull()
});
var actasVersiones = mysqlTable("actas_versiones", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	actaId: bigint("acta_id", {
		mode: "number",
		unsigned: true
	}).notNull().references(() => actas.id, { onDelete: "cascade" }),
	resumen: text("resumen").notNull(),
	acuerdos: text("acuerdos"),
	editadoPor: int("editado_por").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ idxVersiones: index("idx_actas_versiones").on(t.actaId, t.createdAt) }));
var logsAcciones = mysqlTable("logs_acciones", {
	id: bigint("id", {
		mode: "number",
		unsigned: true
	}).primaryKey().autoincrement(),
	usuarioId: int("usuario_id").references(() => usuarios.id),
	accion: varchar("accion", { length: 50 }).notNull(),
	tablaDestino: varchar("tabla_destino", { length: 50 }),
	idDestino: varchar("id_destino", { length: 50 }),
	payloadJson: text("payload_json"),
	ip: varchar("ip", { length: 45 }),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxUsuario: index("idx_logs_usuario").on(t.usuarioId, t.createdAt),
	idxTabla: index("idx_logs_tabla").on(t.tablaDestino, t.idDestino)
}));
var jobs = mysqlTable("jobs", {
	id: varchar("id", { length: 36 }).primaryKey(),
	tipo: varchar("tipo", { length: 50 }).notNull(),
	estado: varchar("estado", { length: 16 }).notNull().default("pendiente"),
	payloadJson: text("payload_json"),
	resultadoJson: text("resultado_json"),
	usuarioId: int("usuario_id").references(() => usuarios.id),
	total: int("total").notNull().default(0),
	procesados: int("procesados").notNull().default(0),
	errores: int("errores").notNull().default(0),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({ idxUsuario: index("idx_jobs_usuario").on(t.usuarioId, t.createdAt) }));
var efemerides = mysqlTable("efemerides", {
	id: int("id").primaryKey().autoincrement(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	titulo: varchar("titulo", { length: 200 }).notNull(),
	descripcion: text("descripcion"),
	cursosResponsables: text("cursos_responsables"),
	docenteResponsable: varchar("docente_responsable", { length: 200 }),
	estado: varchar("estado", { length: 20 }).notNull().default("planificado"),
	notas: text("notas"),
	createdBy: int("created_by").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({ idxFecha: index("idx_efem_fecha").on(t.fecha) }));
var salidas = mysqlTable("salidas", {
	cursoMoodleId: int("curso_moodle_id"),
	id: int("id").primaryKey().autoincrement(),
	titulo: varchar("titulo", { length: 200 }).notNull(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	destino: varchar("destino", { length: 300 }).notNull(),
	descripcion: text("descripcion"),
	responsableNombre: varchar("responsable_nombre", { length: 200 }).notNull(),
	cursoNombre: varchar("curso_nombre", { length: 200 }).notNull(),
	cantidadAlumnos: int("cantidad_alumnos"),
	costoEstimado: varchar("costo_estimado", { length: 50 }),
	estado: varchar("estado", { length: 20 }).notNull().default("borrador"),
	uploadToken: varchar("upload_token", { length: 36 }).notNull(),
	documentoPath: varchar("documento_path", { length: 500 }),
	documentoNombre: varchar("documento_nombre", { length: 200 }),
	documentoSubidoAt: timestamp("documento_subido_at"),
	notas: text("notas"),
	createdBy: int("created_by").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({
	idxFecha: index("idx_salidas_fecha").on(t.fecha),
	idxCurso: index("idx_salidas_curso").on(t.cursoMoodleId),
	uqToken: uniqueIndex("uq_salidas_token").on(t.uploadToken)
}));
var salidasAutorizaciones = mysqlTable("salidas_autorizaciones", {
	id: int("id").primaryKey().autoincrement(),
	salidaId: int("salida_id").notNull().references(() => salidas.id, { onDelete: "cascade" }),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	uploadToken: varchar("upload_token", { length: 36 }).notNull(),
	documentoPath: varchar("documento_path", { length: 500 }),
	documentoNombre: varchar("documento_nombre", { length: 200 }),
	documentoSubidoAt: timestamp("documento_subido_at"),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({
	idxSalida: index("idx_salidaaut_salida").on(t.salidaId),
	idxAlumno: index("idx_salidaaut_alumno").on(t.alumnoMoodleId),
	uqToken: uniqueIndex("uq_salidaaut_token").on(t.uploadToken),
	uqSalidaAl: uniqueIndex("uq_salidaaut_salida_alumno").on(t.salidaId, t.alumnoMoodleId)
}));
var divisionesAula = mysqlTable("divisiones_aula", {
	id: int("id").primaryKey().autoincrement(),
	nombre: varchar("nombre", { length: 100 }).notNull().unique(),
	cursoBaseId: int("curso_base_id").notNull().unique()
});
var materiasDivision = mysqlTable("materias_division", {
	cursoMoodleId: int("curso_moodle_id").primaryKey(),
	divisionId: int("division_id").notNull().references(() => divisionesAula.id)
});
var agrupamientoSesiones = mysqlTable("agrupamiento_sesiones", {
	tipo: varchar("tipo", { length: 12 }).$type().notNull().default("legado"),
	divisionId: int("division_id").references(() => divisionesAula.id),
	criterio: varchar("criterio", { length: 14 }).$type().notNull().default("afinidad"),
	tamano: int("tamano").notNull().default(2),
	hasta: varchar("hasta", { length: 10 }),
	finalizado: boolean("finalizado").notNull().default(false),
	grupoId: int("grupo_id"),
	semilla: varchar("semilla", { length: 64 }),
	padronJson: text("padron_json"),
	id: int("id").primaryKey().autoincrement(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	cursoNombre: varchar("curso_nombre", { length: 200 }).notNull(),
	titulo: varchar("titulo", { length: 200 }).notNull(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	estado: varchar("estado", { length: 16 }).notNull().default("abierta"),
	cantidadEvaluar: int("cantidad_evaluar").notNull().default(5),
	votoToken: varchar("voto_token", { length: 36 }),
	notas: text("notas"),
	modoVoto: varchar("modo_voto", { length: 16 }).notNull().default("calificacion"),
	permiteBloqueo: boolean("permite_bloqueo").notNull().default(true),
	prediccionJson: text("prediccion_json"),
	createdBy: int("created_by").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({
	idxCurso: index("idx_agrup_sesion_curso").on(t.cursoMoodleId),
	idxFecha: index("idx_agrup_sesion_fecha").on(t.fecha),
	uqToken: uniqueIndex("uq_agrup_sesion_token").on(t.votoToken)
}));
var agrupamientoVotos = mysqlTable("agrupamiento_votos", {
	id: int("id").primaryKey().autoincrement(),
	sesionId: int("sesion_id").notNull().references(() => agrupamientoSesiones.id, { onDelete: "cascade" }),
	votanteMoodleId: int("votante_moodle_id").notNull(),
	votanteNombre: varchar("votante_nombre", { length: 200 }).notNull(),
	calificaciones: text("calificaciones").notNull(),
	bloqueadoMoodleId: int("bloqueado_moodle_id"),
	bloqueadoNombre: varchar("bloqueado_nombre", { length: 200 }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (t) => ({
	idxSesion: index("idx_agrup_voto_sesion").on(t.sesionId),
	uqVotante: uniqueIndex("uq_agrup_voto_sesion_votante").on(t.sesionId, t.votanteMoodleId)
}));
var agrupamientoGrupos = mysqlTable("agrupamiento_grupos", {
	id: int("id").primaryKey().autoincrement(),
	sesionId: int("sesion_id").notNull().references(() => agrupamientoSesiones.id, { onDelete: "cascade" }),
	nombre: varchar("nombre", { length: 200 }).notNull(),
	modo: varchar("modo", { length: 20 }).notNull(),
	gruposJson: text("grupos_json").notNull(),
	metaJson: text("meta_json"),
	evaluacion: varchar("evaluacion", { length: 16 }),
	evaluacionNota: text("evaluacion_nota"),
	evaluadoAt: timestamp("evaluado_at"),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ idxSesion: index("idx_agrup_grupos_sesion").on(t.sesionId) }));
var scrumEquipos = mysqlTable("scrum_equipos", {
	id: int("id").primaryKey().autoincrement(),
	grupoId: int("grupo_id").notNull().references(() => agrupamientoGrupos.id),
	equipo: int("equipo").notNull(),
	revision: int("revision").notNull(),
	contenido: mediumtext("contenido").notNull(),
	nombre: varchar("nombre", { length: 50 }).notNull(),
	lider: int("lider"),
	referente: int("referente"),
	desde: varchar("desde", { length: 10 }),
	hasta: varchar("hasta", { length: 10 }),
	actualizadoPor: int("actualizado_por").notNull().references(() => usuarios.id),
	actualizado: timestamp("actualizado").notNull().defaultNow()
}, (t) => [uniqueIndex("uq_scrum_equipo").on(t.grupoId, t.equipo)]);
var agrupamientoEncuestas = mysqlTable("agrupamiento_encuestas", {
	id: int("id").primaryKey().autoincrement(),
	grupoId: int("grupo_id").notNull().references(() => agrupamientoGrupos.id),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	tokenHash: varchar("token_hash", { length: 64 }).unique(),
	venceAt: timestamp("vence_at").notNull(),
	creadoAt: timestamp("creado_at").defaultNow().notNull(),
	respuesta: varchar("respuesta", { length: 16 }),
	comentario: text("comentario"),
	respondidoAt: timestamp("respondido_at")
}, (t) => [uniqueIndex("uq_encuesta_grupo_alumno").on(t.grupoId, t.alumnoMoodleId)]);
var gabineteCasos = mysqlTable("gabinete_casos", {
	id: int("id").primaryKey().autoincrement(),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	alumnoNombre: varchar("alumno_nombre", { length: 200 }).notNull(),
	cursoMoodleId: int("curso_moodle_id"),
	cursoNombre: varchar("curso_nombre", { length: 200 }),
	estado: varchar("estado", { length: 20 }).notNull().default("derivado"),
	nivel: tinyint("nivel").notNull().default(2),
	motivo: text("motivo").notNull(),
	categoriasJson: text("categorias_json"),
	fortalezas: text("fortalezas"),
	origen: varchar("origen", { length: 16 }).notNull().default("derivacion"),
	derivadoPor: int("derivado_por").notNull().references(() => usuarios.id),
	responsableId: int("responsable_id").references(() => usuarios.id),
	proximaRevision: date("proxima_revision", { mode: "string" }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
	cerradoAt: timestamp("cerrado_at")
}, (t) => ({
	idxAlumno: index("idx_gab_caso_alumno").on(t.alumnoMoodleId),
	idxEstado: index("idx_gab_caso_estado").on(t.estado)
}));
var gabineteIntervenciones = mysqlTable("gabinete_intervenciones", {
	id: int("id").primaryKey().autoincrement(),
	casoId: int("caso_id").notNull().references(() => gabineteCasos.id, { onDelete: "cascade" }),
	tipo: varchar("tipo", { length: 24 }).notNull(),
	fecha: date("fecha", { mode: "string" }).notNull(),
	descripcion: text("descripcion").notNull(),
	acuerdos: text("acuerdos"),
	visibleFamilia: boolean("visible_familia").notNull().default(false),
	autorId: int("autor_id").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ idxCaso: index("idx_gab_int_caso").on(t.casoId) }));
var aulaPlanos = mysqlTable("aula_planos", {
	id: int("id").primaryKey().autoincrement(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	cursoNombre: varchar("curso_nombre", { length: 200 }).notNull(),
	nombre: varchar("nombre", { length: 200 }).notNull(),
	columnas: tinyint("columnas").notNull().default(3),
	bancosJson: text("bancos_json").notNull(),
	origen: varchar("origen", { length: 16 }).notNull().default("manual"),
	sesionId: int("sesion_id"),
	vigente: boolean("vigente").notNull().default(false),
	createdBy: int("created_by").notNull().references(() => usuarios.id),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ idxCurso: index("idx_aula_plano_curso").on(t.cursoMoodleId) }));
var aulaOrales = mysqlTable("aula_orales", {
	id: int("id").primaryKey().autoincrement(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	tareaMoodleId: int("tarea_moodle_id").notNull(),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	autorId: int("autor_id").notNull().references(() => usuarios.id),
	revision: int("revision").notNull().default(1),
	versionRubrica: tinyint("version_rubrica").notNull().default(1),
	apoyo: varchar("apoyo", { length: 24 }).$type(),
	estado: varchar("estado", { length: 16 }).$type().notNull(),
	caudales: tinyint("caudales"),
	unidades: tinyint("unidades"),
	justificacion: tinyint("justificacion"),
	devolucion: varchar("devolucion", { length: 500 }).notNull().default(""),
	actualizadoAt: timestamp("actualizado_at").defaultNow().onUpdateNow().notNull()
}, (t) => ({ unica: uniqueIndex("uq_aula_oral_destino").on(t.cursoMoodleId, t.tareaMoodleId, t.alumnoMoodleId) }));
var aulaPublicaciones = mysqlTable("aula_publicaciones", {
	id: int("id").primaryKey().autoincrement(),
	oralId: int("oral_id").notNull().references(() => aulaOrales.id),
	revision: int("revision").notNull(),
	autorId: int("autor_id").notNull().references(() => usuarios.id),
	nota: decimal("nota", {
		precision: 4,
		scale: 2
	}).notNull(),
	devolucion: varchar("devolucion", { length: 500 }).notNull(),
	estado: varchar("estado", { length: 16 }).$type().notNull().default("pendiente"),
	intentos: int("intentos").notNull().default(0),
	intentoMoodle: int("intento_moodle"),
	idProceso: varchar("id_proceso", { length: 36 }),
	procesandoDesde: timestamp("procesando_desde"),
	verificadoAt: timestamp("verificado_at"),
	ultimoError: varchar("ultimo_error", { length: 200 }),
	createdAt: timestamp("created_at").defaultNow().notNull()
}, (t) => ({ unica: uniqueIndex("uq_aula_publicacion_revision").on(t.oralId, t.revision) }));
var fichasApoyo = mysqlTable("fichas_apoyo", {
	id: int("id").primaryKey().autoincrement(),
	cursoMoodleId: int("curso_moodle_id").notNull(),
	alumnoMoodleId: int("alumno_moodle_id").notNull(),
	version: int("version").notNull().default(1),
	barrera: varchar("barrera", { length: 500 }).notNull(),
	ajuste: varchar("ajuste", { length: 500 }).notNull(),
	responsable: varchar("responsable", { length: 120 }).notNull(),
	revision: date("fecha_revision", { mode: "string" }).notNull(),
	ofrecido: varchar("ofrecido", { length: 10 }).$type().notNull().default("pendiente"),
	observacion: varchar("observacion", { length: 500 }).notNull().default(""),
	decision: varchar("decision", { length: 10 }).$type().notNull().default("pendiente"),
	autorId: int("autor_id").notNull().references(() => usuarios.id),
	actualizadoAt: timestamp("actualizado_at").defaultNow().onUpdateNow().notNull()
}, (t) => ({ unica: uniqueIndex("uq_ficha_apoyo_curso_alumno").on(t.cursoMoodleId, t.alumnoMoodleId) }));
//#endregion
//#region deploy/demo/blitz-politica.mjs
var destinosBlitz = Object.freeze({
	sitio: "https://legajo.alere.prod.page",
	campus: "https://aonrggh8-laravel-alere-campus.apps-2.websson.cloud",
	hostDB: "db-legajo-demo",
	base: "legajo_demo",
	usuarioDB: "legajo_demo"
});
/** La marca de sólo lectura en la imagen conserva el control al cambiar el comando o las variables.
* @param {Record<string, string | undefined>} entorno
*/
function requiereBlitz(entorno) {
	return fs.existsSync("/etc/alere-demo-blitz") || entorno.LEGAJO_DEMO_PROVEEDOR === "blitz-uppcoder";
}
/** @param {string | undefined} texto */
function origenPublico(texto) {
	if (!texto) return null;
	const url = URL.parse(texto);
	if (!url || url.protocol !== "https:" || url.port || texto !== url.origin && texto !== url.origin + "/") return null;
	const host = url.hostname;
	if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) || /(?:^|\.)(?:pds\.edu\.ar|localhost|local|internal|arpa|invalid|test|example)$/.test(host)) return null;
	return url.origin;
}
/**
* @param {Record<string, string | undefined>} entorno
* @param {{sitio:string, campus:string, hostDB:string, base:string, usuarioDB:string}} destinos
*/
function comprobarBlitz(entorno, destinos = destinosBlitz) {
	if (entorno.LEGAJO_DEMO_ALOJADA !== "1" || entorno.LEGAJO_DEMO_PROVEEDOR !== "blitz-uppcoder") throw new Error("Blitz requiere el modo de demostración alojada de Alere.");
	const sitio = origenPublico(destinos.sitio);
	const campus = origenPublico(destinos.campus);
	if (!sitio || !campus || sitio === campus || !new URL(sitio).hostname.endsWith(".prod.page") || origenPublico(entorno.ORIGIN) !== sitio || [
		"DEMO_MOODLE_ORIGIN",
		"MOODLE_URL",
		"MOODLE_AULA_URL"
	].some((k) => origenPublico(entorno[k]) !== campus)) throw new Error("Los orígenes de Legajo y Moodle deben coincidir con los aprobados para esta demo.");
	const cadena = entorno.DATABASE_URL ?? "";
	const db = URL.parse(cadena);
	if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(destinos.hostDB) || ["db", "localhost"].includes(destinos.hostDB) || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(destinos.usuarioDB) || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(destinos.base) || /^(?:mysql|information_schema|performance_schema|sys|roodjhvw_.*)$/i.test(destinos.base) || !db || db.protocol !== "mysql:" || db.hostname !== destinos.hostDB || db.port !== "3306" || db.username !== destinos.usuarioDB || !db.password || db.pathname !== "/" + destinos.base || /[?#\s\\]/.test(cadena) || cadena !== db.href) throw new Error("La conexión debe apuntar a la base privada y al usuario asignados a esta demo en Blitz.");
	return destinos.base;
}
//#endregion
//#region src/lib/server/demo-alojada.ts
/** La demo comercial tiene una base y un campus propios. Se valida antes de crear el pool o enviar tokens. */
function comprobarDemoAlojada(entorno) {
	if (requiereBlitz(entorno)) {
		comprobarBlitz(entorno);
		return;
	}
	if (entorno.LEGAJO_DEMO_ALOJADA !== "1") return;
	const db = URL.parse(entorno.DATABASE_URL ?? "");
	if (!db || db.protocol !== "mysql:" || db.hostname !== "db" || db.port && db.port !== "3306" || db.username !== "legajo_demo" || db.pathname !== "/legajo_demo" || db.search || db.hash) throw new Error("La demo Alere requiere su base legajo_demo en el servicio db.");
	const campus = URL.parse(entorno.DEMO_MOODLE_ORIGIN ?? "");
	const sitio = URL.parse(entorno.ORIGIN ?? "");
	if (!campus || campus.protocol !== "https:" || campus.href !== campus.origin + "/" || !/^campus\.(?:alere\.(?:[a-z]{2,24}|(?:com|org|edu|net|co)\.[a-z]{2})|(?:[0-9]{1,3}-){3}[0-9]{1,3}\.(?:sslip|nip)\.io)$/.test(campus.hostname) || !sitio || sitio.protocol !== "https:" || sitio.href !== sitio.origin + "/" || sitio.hostname !== campus.hostname.replace(/^campus\./, "legajo.")) throw new Error("Configurá el origen HTTPS del campus independiente de Alere.");
	for (const clave of ["MOODLE_URL", "MOODLE_AULA_URL"]) if (URL.parse(entorno[clave] ?? "")?.href !== campus.href) throw new Error("Los servicios de la demo deben usar su propio campus.");
}
//#endregion
//#region src/lib/server/db/index.ts
if (!private_env.DATABASE_URL) throw new Error("[legajo] DATABASE_URL no está configurada. Revisá tu archivo .env");
comprobarDemoAlojada(private_env);
var db = drizzle(mysql.createPool({
	uri: private_env.DATABASE_URL,
	waitForConnections: true,
	connectionLimit: private_env.DB_POOL_SIZE ? parseInt(private_env.DB_POOL_SIZE, 10) : 10,
	enableKeepAlive: true
}), {
	schema: schema_exports,
	mode: "default"
});
async function initDb() {
	if (private_env.SKIP_DB_INIT === "1" || private_env.NODE_ENV === "production") {
		console.log("[legajo] initDb omitido (SKIP_DB_INIT=1 o NODE_ENV=production)");
		return;
	}
	try {
		await migrate(db, { migrationsFolder: resolve("drizzle") });
		console.log("[legajo] Base de datos inicializada correctamente");
	} catch (err) {
		const msg = err instanceof Error ? err.message : String(err);
		if (msg.includes("already exists")) {
			console.log("[legajo] Tablas ya existen, migracion omitida");
			return;
		}
		console.error("[legajo] Error al inicializar DB:", msg);
	}
}

export { notasNucleo as A, criteriosAula as B, clasesAula as C, salidasAutorizaciones as D, salidas as E, gabineteIntervenciones as F, actasAlumnos as G, actas as H, actasAsistentes as I, fichasApoyo as J, efemerides as K, actasTareas as L, actasVersiones as M, reincorporaciones as N, firmasLibro as O, jobs as P, syncLogs as a, agrupamientoSesiones as b, scrumEquipos as c, db as d, agrupamientoGrupos as e, agrupamientoEncuestas as f, aulaOrales as g, aulaPublicaciones as h, initDb as i, divisionesAula as j, agrupamientoVotos as k, logsAcciones as l, materiasDivision as m, aulaPlanos as n, cacheCursos as o, gabineteCasos as p, comprobarDemoAlojada as q, roles as r, sessions as s, observaciones as t, usuarios as u, vinculosFamilia as v, faltasAlumnos as w, faltas as x, amonestaciones as y, nucleosAula as z };
//# sourceMappingURL=db-EpmJEgiT.js.map
