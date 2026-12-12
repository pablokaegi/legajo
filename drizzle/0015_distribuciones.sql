CREATE TABLE IF NOT EXISTS divisiones_aula (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre varchar(100) NOT NULL UNIQUE,
  curso_base_id int NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS materias_division (
  curso_moodle_id int NOT NULL PRIMARY KEY,
  division_id int NOT NULL REFERENCES divisiones_aula(id)
);
--> statement-breakpoint
ALTER TABLE agrupamiento_sesiones
  ADD COLUMN IF NOT EXISTS tipo varchar(12) NOT NULL DEFAULT 'legado',
  ADD COLUMN IF NOT EXISTS division_id int NULL REFERENCES divisiones_aula(id),
  ADD COLUMN IF NOT EXISTS criterio varchar(14) NOT NULL DEFAULT 'afinidad',
  ADD COLUMN IF NOT EXISTS tamano int NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS hasta varchar(10) NULL,
  ADD COLUMN IF NOT EXISTS finalizado boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS grupo_id int NULL,
  ADD COLUMN IF NOT EXISTS semilla varchar(64) NULL,
  ADD COLUMN IF NOT EXISTS padron_json text NULL;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS agrupamiento_encuestas (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  grupo_id int NOT NULL REFERENCES agrupamiento_grupos(id),
  alumno_moodle_id int NOT NULL,
  token_hash varchar(64) NULL UNIQUE,
  vence_at timestamp NOT NULL,
  creado_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  respuesta varchar(16) NULL,
  comentario text NULL,
  respondido_at timestamp NULL,
  UNIQUE KEY uq_encuesta_grupo_alumno (grupo_id, alumno_moodle_id)
);
