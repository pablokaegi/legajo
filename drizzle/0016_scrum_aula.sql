CREATE TABLE IF NOT EXISTS scrum_equipos (
  id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  grupo_id int NOT NULL REFERENCES agrupamiento_grupos(id),
  equipo int NOT NULL,
  revision int NOT NULL,
  contenido mediumtext NOT NULL,
  nombre varchar(50) NOT NULL,
  lider int NULL,
  referente int NULL,
  desde varchar(10) NULL,
  hasta varchar(10) NULL,
  actualizado_por int NOT NULL REFERENCES usuarios(id),
  actualizado timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_scrum_equipo (grupo_id, equipo)
);
