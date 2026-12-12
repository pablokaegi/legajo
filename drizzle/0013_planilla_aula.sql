-- Las observaciones puntuales anteriores no son evaluaciones colectivas.
CREATE TABLE IF NOT EXISTS clases_aula (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id int NOT NULL REFERENCES usuarios(id),
  curso_moodle_id int NOT NULL,
  fecha varchar(10) NOT NULL,
  bloque tinyint NOT NULL,
  activos varchar(100) NOT NULL,
  revision int NOT NULL DEFAULT 1,
  actualizado timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_aula_clase (curso_moodle_id, usuario_id, fecha, bloque)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS criterios_aula (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id int NOT NULL REFERENCES usuarios(id),
  curso_moodle_id int NOT NULL,
  anio int NOT NULL,
  desde varchar(10) NOT NULL,
  hasta varchar(10) NOT NULL,
  peso tinyint NOT NULL,
  items text NOT NULL,
  puntuales boolean NOT NULL DEFAULT FALSE,
  revision int NOT NULL DEFAULT 1,
  UNIQUE KEY uq_aula_criterios (curso_moodle_id, usuario_id, anio)
);
--> statement-breakpoint
ALTER TABLE observaciones
  ADD COLUMN IF NOT EXISTS clase_id int NULL REFERENCES clases_aula(id),
  ADD COLUMN IF NOT EXISTS celular tinyint NULL,
  ADD COLUMN IF NOT EXISTS llegada_tarde tinyint(1) NULL,
  ADD COLUMN IF NOT EXISTS trabajo_aulico tinyint NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS uq_clase_alumno ON observaciones (clase_id, alumno_moodle_id);
