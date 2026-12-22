-- Migração de Autenticação (SGE)
-- Adiciona suporte a login seguro com email único e senha_hash (bcrypt) na tabela perfis.

USE `sge_db`;

-- Garante que registros antigos sem email/senha (caso existam em ambiente de dev) não quebrem o ALTER
UPDATE `perfis`
SET `email` = CONCAT('usuario_', `id`, '@sge.local')
WHERE `email` IS NULL OR CHAR_LENGTH(TRIM(`email`)) = 0;

ALTER TABLE `perfis`
  MODIFY COLUMN `email` varchar(150) NOT NULL,
  ADD COLUMN `senha_hash` varchar(255) NOT NULL DEFAULT '',
  ADD UNIQUE KEY `uq_perfis_email` (`email`),
  ADD CONSTRAINT `chk_perfis_email` CHECK ((char_length(trim(`email`)) > 0));
