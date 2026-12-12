CREATE TABLE IF NOT EXISTS nucleos_aula (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  clave varchar(36) NOT NULL UNIQUE,
  curso_moodle_id int NOT NULL,
  usuario_id int NOT NULL REFERENCES usuarios(id),
  anio int NOT NULL,
  etapa tinyint NOT NULL,
  tipo varchar(12) NOT NULL,
  nucleo varchar(90) NOT NULL,
  fecha varchar(10) NOT NULL,
  item_id int NULL,
  revision int NOT NULL DEFAULT 1,
  UNIQUE KEY uq_nucleo_docente (curso_moodle_id, usuario_id, anio, nucleo),
  UNIQUE KEY uq_nucleo_origen (curso_moodle_id, usuario_id, anio, item_id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS notas_nucleo (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nucleo_id int NOT NULL REFERENCES nucleos_aula(id),
  alumno_id int NOT NULL,
  inicial tinyint NULL,
  r1 tinyint NULL,
  r2 tinyint NULL,
  coloquio tinyint NULL,
  febrero tinyint NULL,
  ausente boolean NOT NULL DEFAULT FALSE,
  referencia varchar(24) NULL,
  enviada tinyint NULL,
  intento tinyint NULL,
  actualizado timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_nucleo_alumno (nucleo_id, alumno_id)
);
