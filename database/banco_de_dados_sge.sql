-- --------------------------------------------------------
-- Servidor:                     127.0.0.1
-- Versão do servidor:           8.0.46 - MySQL Community Server - GPL
-- OS do Servidor:               Win64
-- HeidiSQL Versão:              12.21.0.7344
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Copiando estrutura do banco de dados para sge_db
CREATE DATABASE IF NOT EXISTS `sge_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `sge_db`;

-- Copiando estrutura para tabela sge_db.cursos
CREATE TABLE IF NOT EXISTS `cursos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `perfil_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text,
  `instituicao` varchar(150) DEFAULT NULL,
  `data_inicio` date DEFAULT NULL,
  `data_termino` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_cursos_perfil` (`perfil_id`),
  CONSTRAINT `fk_cursos_perfil` FOREIGN KEY (`perfil_id`) REFERENCES `perfis` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_cursos_datas` CHECK (((`data_inicio` is null) or (`data_termino` is null) or (`data_termino` >= `data_inicio`))),
  CONSTRAINT `chk_cursos_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.disciplinas
CREATE TABLE IF NOT EXISTS `disciplinas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `curso_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `professor` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_disciplinas_curso` (`curso_id`),
  CONSTRAINT `fk_disciplinas_curso` FOREIGN KEY (`curso_id`) REFERENCES `cursos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_disciplinas_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.itens_organizacao_semanal
CREATE TABLE IF NOT EXISTS `itens_organizacao_semanal` (
  `id` int NOT NULL AUTO_INCREMENT,
  `perfil_id` int NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `dia_semana` enum('Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo') NOT NULL,
  `horario` time DEFAULT NULL,
  `observacoes` text,
  `concluido` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_itens_semanais_grade` (`perfil_id`,`dia_semana`,`horario`),
  CONSTRAINT `fk_itens_semanais_perfil` FOREIGN KEY (`perfil_id`) REFERENCES `perfis` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_itens_semanais_titulo` CHECK ((char_length(trim(`titulo`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.perfis
CREATE TABLE IF NOT EXISTS `perfis` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `data_nascimento` date DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_perfis_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.prova_tema
CREATE TABLE IF NOT EXISTS `prova_tema` (
  `prova_id` int NOT NULL,
  `tema_id` int NOT NULL,
  PRIMARY KEY (`prova_id`,`tema_id`),
  KEY `fk_prova_tema_tema` (`tema_id`),
  CONSTRAINT `fk_prova_tema_prova` FOREIGN KEY (`prova_id`) REFERENCES `provas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_prova_tema_tema` FOREIGN KEY (`tema_id`) REFERENCES `temas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.provas
CREATE TABLE IF NOT EXISTS `provas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `disciplina_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `data_realizacao` date NOT NULL,
  `descricao` text,
  `horario` time DEFAULT NULL,
  `concluida` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_provas_disciplina` (`disciplina_id`),
  KEY `idx_provas_data` (`concluida`,`data_realizacao`),
  CONSTRAINT `fk_provas_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_provas_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.temas
CREATE TABLE IF NOT EXISTS `temas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `disciplina_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `concluido` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_temas_disciplina_concluido` (`disciplina_id`,`concluido`),
  CONSTRAINT `fk_temas_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_temas_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.trabalho_tema
CREATE TABLE IF NOT EXISTS `trabalho_tema` (
  `trabalho_id` int NOT NULL,
  `tema_id` int NOT NULL,
  PRIMARY KEY (`trabalho_id`,`tema_id`),
  KEY `fk_trabalho_tema_tema` (`tema_id`),
  CONSTRAINT `fk_trabalho_tema_tema` FOREIGN KEY (`tema_id`) REFERENCES `temas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_trabalho_tema_trabalho` FOREIGN KEY (`trabalho_id`) REFERENCES `trabalhos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para tabela sge_db.trabalhos
CREATE TABLE IF NOT EXISTS `trabalhos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `disciplina_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `data_entrega` date NOT NULL,
  `descricao` text,
  `horario` time DEFAULT NULL,
  `entregue` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_trabalhos_disciplina` (`disciplina_id`),
  KEY `idx_trabalhos_prazo` (`entregue`,`data_entrega`),
  CONSTRAINT `fk_trabalhos_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_trabalhos_nome` CHECK ((char_length(trim(`nome`)) > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Exportação de dados foi desmarcado.

-- Copiando estrutura para view sge_db.vw_progresso_curso
-- Criando tabela temporária para evitar erros de dependência de VIEW
CREATE TABLE `vw_progresso_curso` (
	`curso_id` INT NOT NULL,
	`perfil_id` INT NOT NULL,
	`nome` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`total_disciplinas` BIGINT NOT NULL,
	`progresso` DECIMAL(31,2) NOT NULL,
	`status` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci'
);

-- Copiando estrutura para view sge_db.vw_progresso_disciplina
-- Criando tabela temporária para evitar erros de dependência de VIEW
CREATE TABLE `vw_progresso_disciplina` (
	`disciplina_id` INT NOT NULL,
	`curso_id` INT NOT NULL,
	`nome` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`professor` VARCHAR(1) NULL COLLATE 'utf8mb4_0900_ai_ci',
	`total_temas` BIGINT NOT NULL,
	`temas_concluidos` DECIMAL(25,0) NOT NULL,
	`progresso` DECIMAL(31,2) NOT NULL,
	`status` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci'
);

-- Copiando estrutura para trigger sge_db.trg_prova_tema_bi
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';
DELIMITER //
CREATE TRIGGER `trg_prova_tema_bi` BEFORE INSERT ON `prova_tema` FOR EACH ROW BEGIN
    IF (SELECT disciplina_id FROM provas WHERE id = NEW.prova_id)
       <> (SELECT disciplina_id FROM temas WHERE id = NEW.tema_id) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'O tema deve pertencer a mesma disciplina da prova.';
    END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Copiando estrutura para trigger sge_db.trg_trabalho_tema_bi
SET @OLDTMP_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';
DELIMITER //
CREATE TRIGGER `trg_trabalho_tema_bi` BEFORE INSERT ON `trabalho_tema` FOR EACH ROW BEGIN
    IF (SELECT disciplina_id FROM trabalhos WHERE id = NEW.trabalho_id)
       <> (SELECT disciplina_id FROM temas WHERE id = NEW.tema_id) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'O tema deve pertencer a mesma disciplina do trabalho.';
    END IF;
END//
DELIMITER ;
SET SQL_MODE=@OLDTMP_SQL_MODE;

-- Removendo tabela temporária e criando a estrutura VIEW final
DROP TABLE IF EXISTS `vw_progresso_curso`;
CREATE ALGORITHM=UNDEFINED SQL SECURITY DEFINER VIEW `vw_progresso_curso` AS select `b`.`curso_id` AS `curso_id`,`b`.`perfil_id` AS `perfil_id`,`b`.`nome` AS `nome`,`b`.`total_disciplinas` AS `total_disciplinas`,`b`.`progresso` AS `progresso`,(case when (`b`.`progresso` = 0) then 'Não Iniciado' when (`b`.`progresso` < 100) then 'Em Andamento' else 'Concluído' end) AS `status` from (select `c`.`id` AS `curso_id`,`c`.`perfil_id` AS `perfil_id`,`c`.`nome` AS `nome`,count(`x`.`disciplina_id`) AS `total_disciplinas`,coalesce(round(avg(`x`.`p`),2),0) AS `progresso` from (`cursos` `c` left join (select `d`.`id` AS `disciplina_id`,`d`.`curso_id` AS `curso_id`,coalesce(((sum(`t`.`concluido`) / nullif(count(`t`.`id`),0)) * 100),0) AS `p` from (`disciplinas` `d` left join `temas` `t` on((`t`.`disciplina_id` = `d`.`id`))) group by `d`.`id`,`d`.`curso_id`) `x` on((`x`.`curso_id` = `c`.`id`))) group by `c`.`id`,`c`.`perfil_id`,`c`.`nome`) `b`
;

-- Removendo tabela temporária e criando a estrutura VIEW final
DROP TABLE IF EXISTS `vw_progresso_disciplina`;
CREATE ALGORITHM=UNDEFINED SQL SECURITY DEFINER VIEW `vw_progresso_disciplina` AS select `b`.`disciplina_id` AS `disciplina_id`,`b`.`curso_id` AS `curso_id`,`b`.`nome` AS `nome`,`b`.`professor` AS `professor`,`b`.`total_temas` AS `total_temas`,`b`.`temas_concluidos` AS `temas_concluidos`,`b`.`progresso` AS `progresso`,(case when (`b`.`progresso` = 0) then 'Não Iniciado' when (`b`.`progresso` < 100) then 'Em Andamento' else 'Concluído' end) AS `status` from (select `d`.`id` AS `disciplina_id`,`d`.`curso_id` AS `curso_id`,`d`.`nome` AS `nome`,`d`.`professor` AS `professor`,count(`t`.`id`) AS `total_temas`,coalesce(sum(`t`.`concluido`),0) AS `temas_concluidos`,coalesce(round(((sum(`t`.`concluido`) / nullif(count(`t`.`id`),0)) * 100),2),0) AS `progresso` from (`disciplinas` `d` left join `temas` `t` on((`t`.`disciplina_id` = `d`.`id`))) group by `d`.`id`,`d`.`curso_id`,`d`.`nome`,`d`.`professor`) `b`
;

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
