-- MariaDB. No inferir cursos o autorizaciones a partir de texto libre.
ALTER TABLE `actas` ADD COLUMN IF NOT EXISTS `curso_moodle_id` int NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_actas_curso` ON `actas` (`curso_moodle_id`);
--> statement-breakpoint
ALTER TABLE `salidas` ADD COLUMN IF NOT EXISTS `curso_moodle_id` int NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_salidas_curso` ON `salidas` (`curso_moodle_id`);
--> statement-breakpoint
ALTER TABLE `reincorporaciones`
  ADD COLUMN IF NOT EXISTS `curso_moodle_id` int NULL,
  ADD COLUMN IF NOT EXISTS `resolucion` varchar(200) NULL,
  ADD COLUMN IF NOT EXISTS `autorizado_por` int NULL REFERENCES `usuarios`(`id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_reinc_curso` ON `reincorporaciones` (`curso_moodle_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `firmas_libro` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `amonestacion_id` bigint unsigned NOT NULL,
  `parte` varchar(16) NOT NULL,
  `registrado_por` int NOT NULL,
  `folio` varchar(60) NULL,
  `huella` varchar(64) NOT NULL,
  `creado` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_firma_asiento_parte` (`amonestacion_id`, `parte`),
  CONSTRAINT `fk_firma_asiento` FOREIGN KEY (`amonestacion_id`) REFERENCES `amonestaciones`(`id`),
  CONSTRAINT `fk_firma_personal` FOREIGN KEY (`registrado_por`) REFERENCES `usuarios`(`id`)
);
