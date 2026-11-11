-- ========================================================
-- SGE — SISTEMA DE GERENCIAMENTO DE ESTUDOS
-- Script 02: Dados de Teste (Seed) e Testes de Validação
-- Arquivo: 02_sge_seed_e_testes.sql
-- ========================================================

USE `sge_db`;

-- --------------------------------------------------------
-- 1. CARGA DE DADOS DE TESTE (SEED)
-- --------------------------------------------------------

-- 1.1 Criar Perfil de Estudante
INSERT INTO perfis (nome, data_nascimento, email)
VALUES ('Estudante Teste', '1998-05-20', 'teste@exemplo.com');
SET @perfil := LAST_INSERT_ID();

-- 1.2 Criar Curso
INSERT INTO cursos (perfil_id, nome, instituicao, data_inicio, data_termino)
VALUES (@perfil, 'Análise e Desenvolvimento de Sistemas', 'FATEC Sorocaba', '2025-02-01', '2027-12-15');
SET @curso := LAST_INSERT_ID();

-- 1.3 Criar Disciplinas (inclui disciplina sem temas para exercitar a RN14)
INSERT INTO disciplinas (curso_id, nome, professor) 
VALUES (@curso, 'Banco de Dados', 'Prof. A');
SET @d_bd := LAST_INSERT_ID();

INSERT INTO disciplinas (curso_id, nome, professor) 
VALUES (@curso, 'Lógica de Programação', NULL);
SET @d_lp := LAST_INSERT_ID();

INSERT INTO disciplinas (curso_id, nome) 
VALUES (@curso, 'Engenharia de Software');
SET @d_es := LAST_INSERT_ID();

-- 1.4 Criar Temas
INSERT INTO temas (disciplina_id, nome, concluido) 
VALUES (@d_bd, 'Modelagem Entidade-Relacionamento', TRUE);
SET @t_mer := LAST_INSERT_ID();

INSERT INTO temas (disciplina_id, nome, concluido) 
VALUES (@d_bd, 'Normalização', FALSE);
SET @t_norm := LAST_INSERT_ID();

INSERT INTO temas (disciplina_id, nome, concluido) 
VALUES (@d_bd, 'SQL: DDL e DML', FALSE);

INSERT INTO temas (disciplina_id, nome, concluido) 
VALUES (@d_lp, 'Estruturas condicionais', TRUE);

INSERT INTO temas (disciplina_id, nome, concluido) 
VALUES (@d_lp, 'Laços de repetição', TRUE);

-- 1.5 Criar Trabalhos e Vínculos
INSERT INTO trabalhos (disciplina_id, nome, data_entrega, horario)
VALUES (@d_bd, 'Projeto de banco da ONG', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '23:59:00');
SET @trab := LAST_INSERT_ID();

INSERT INTO trabalho_tema (trabalho_id, tema_id) 
VALUES (@trab, @t_mer), (@trab, @t_norm);

-- 1.6 Criar Provas e Vínculos (exercitando RN05: prova sem tema)
INSERT INTO provas (disciplina_id, nome, data_realizacao, horario)
VALUES (@d_bd, 'P1 de Banco de Dados', DATE_ADD(CURDATE(), INTERVAL 10 DAY), '08:00:00');
SET @prova := LAST_INSERT_ID();

INSERT INTO prova_tema (prova_id, tema_id) 
VALUES (@prova, @t_norm);

INSERT INTO provas (disciplina_id, nome, data_realizacao)
VALUES (@d_lp, 'Prova surpresa de Lógica', DATE_ADD(CURDATE(), INTERVAL 3 DAY));

-- 1.7 Criar Itens do Planner Semanal
INSERT INTO itens_organizacao_semanal (perfil_id, titulo, dia_semana, horario)
VALUES (@perfil, 'Revisar normalização', 'Terça', '19:00:00'),
       (@perfil, 'Treino de lógica', 'Segunda', '20:00:00');

-- --------------------------------------------------------
-- 2. QUERIES DE VALIDAÇÃO DAS REGRAS DE NEGÓCIO
-- --------------------------------------------------------

-- Teste 1: Consulta às views de progresso (RN07, RN08, RN14, RN15)
-- Resultado Esperado:
--   - Banco de Dados: 33,33% (Em Andamento)
--   - Lógica de Programação: 100,00% (Concluído)
--   - Engenharia de Software: 0,00% (Não Iniciado)
--   - Curso: 44,44% (Em Andamento)
SELECT * FROM vw_progresso_disciplina ORDER BY disciplina_id;
SELECT * FROM vw_progresso_curso;

-- Teste 2: Trigger de consistência cruzada
-- Deve FALHAR com Erro 1644: 'O tema deve pertencer a mesma disciplina do trabalho.'
-- INSERT INTO trabalho_tema (trabalho_id, tema_id)
-- VALUES (@trab, (SELECT id FROM temas WHERE nome = 'Laços de repetição'));

-- Teste 3: Excluir tema remove apenas o vínculo N:N (RN04)
-- DELETE FROM temas WHERE id = @t_mer;
-- SELECT (SELECT COUNT(*) FROM trabalhos) AS trabalhos,
--        (SELECT COUNT(*) FROM trabalho_tema WHERE trabalho_id = @trab) AS vinculos;

-- Teste 4: Contagem de dependências antes de excluir curso (RN02)
-- SELECT
--   (SELECT COUNT(*) FROM disciplinas WHERE curso_id = @curso) AS disciplinas,
--   (SELECT COUNT(*) FROM temas t JOIN disciplinas d ON d.id = t.disciplina_id WHERE d.curso_id = @curso) AS temas,
--   (SELECT COUNT(*) FROM trabalhos w JOIN disciplinas d ON d.id = w.disciplina_id WHERE d.curso_id = @curso) AS trabalhos,
--   (SELECT COUNT(*) FROM provas p JOIN disciplinas d ON d.id = p.disciplina_id WHERE d.curso_id = @curso) AS provas;

-- Teste 5: Exclusão em cascata total (RN03 e RNF01)
-- DELETE FROM perfis WHERE id = @perfil;
-- Todas as tabelas voltam a ter contagem zero.

