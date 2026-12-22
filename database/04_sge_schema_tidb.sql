-- Schema SGE compatível com TiDB Cloud Starter (MySQL 8.0 protocol)
-- Observação: Triggers foram omitidos pois o TiDB Starter não os suporta;
-- a validação de mesma disciplina para trabalho_tema/prova_tema é garantida pelo Backend FastAPI.

CREATE DATABASE IF NOT EXISTS `sge_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `sge_db`;

CREATE TABLE IF NOT EXISTS `perfis` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `data_nascimento` date DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_perfis_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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
  CONSTRAINT `fk_cursos_perfil` FOREIGN KEY (`perfil_id`) REFERENCES `perfis` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `disciplinas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `curso_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `professor` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_disciplinas_curso` (`curso_id`),
  CONSTRAINT `fk_disciplinas_curso` FOREIGN KEY (`curso_id`) REFERENCES `cursos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `temas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `disciplina_id` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `concluido` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_temas_disciplina_concluido` (`disciplina_id`,`concluido`),
  CONSTRAINT `fk_temas_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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
  CONSTRAINT `fk_trabalhos_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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
  CONSTRAINT `fk_provas_disciplina` FOREIGN KEY (`disciplina_id`) REFERENCES `disciplinas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `trabalho_tema` (
  `trabalho_id` int NOT NULL,
  `tema_id` int NOT NULL,
  PRIMARY KEY (`trabalho_id`,`tema_id`),
  KEY `fk_trabalho_tema_tema` (`tema_id`),
  CONSTRAINT `fk_trabalho_tema_tema` FOREIGN KEY (`tema_id`) REFERENCES `temas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_trabalho_tema_trabalho` FOREIGN KEY (`trabalho_id`) REFERENCES `trabalhos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `prova_tema` (
  `prova_id` int NOT NULL,
  `tema_id` int NOT NULL,
  PRIMARY KEY (`prova_id`,`tema_id`),
  KEY `fk_prova_tema_tema` (`tema_id`),
  CONSTRAINT `fk_prova_tema_prova` FOREIGN KEY (`prova_id`) REFERENCES `provas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_prova_tema_tema` FOREIGN KEY (`tema_id`) REFERENCES `temas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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
  CONSTRAINT `fk_itens_semanais_perfil` FOREIGN KEY (`perfil_id`) REFERENCES `perfis` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE OR REPLACE VIEW `vw_progresso_disciplina` AS
SELECT
  b.disciplina_id,
  b.curso_id,
  b.nome,
  b.professor,
  b.total_temas,
  b.temas_concluidos,
  b.progresso,
  CASE
    WHEN b.progresso = 0 THEN 'Não Iniciado'
    WHEN b.progresso < 100 THEN 'Em Andamento'
    ELSE 'Concluído'
  END AS status
FROM (
  SELECT
    d.id AS disciplina_id,
    d.curso_id,
    d.nome,
    d.professor,
    COUNT(t.id) AS total_temas,
    COALESCE(SUM(t.concluido), 0) AS temas_concluidos,
    COALESCE(ROUND((SUM(t.concluido) / NULLIF(COUNT(t.id), 0)) * 100, 2), 0) AS progresso
  FROM disciplinas d
  LEFT JOIN temas t ON t.disciplina_id = d.id
  GROUP BY d.id, d.curso_id, d.nome, d.professor
) b;

CREATE OR REPLACE VIEW `vw_progresso_curso` AS
SELECT
  b.curso_id,
  b.perfil_id,
  b.nome,
  b.total_disciplinas,
  b.progresso,
  CASE
    WHEN b.progresso = 0 THEN 'Não Iniciado'
    WHEN b.progresso < 100 THEN 'Em Andamento'
    ELSE 'Concluído'
  END AS status
FROM (
  SELECT
    c.id AS curso_id,
    c.perfil_id,
    c.nome,
    COUNT(x.disciplina_id) AS total_disciplinas,
    COALESCE(ROUND(AVG(x.p), 2), 0) AS progresso
  FROM cursos c
  LEFT JOIN (
    SELECT
      d.id AS disciplina_id,
      d.curso_id,
      COALESCE((SUM(t.concluido) / NULLIF(COUNT(t.id), 0)) * 100, 0) AS p
    FROM disciplinas d
    LEFT JOIN temas t ON t.disciplina_id = d.id
    GROUP BY d.id, d.curso_id
  ) x ON x.curso_id = c.id
  GROUP BY c.id, c.perfil_id, c.nome
) b;
