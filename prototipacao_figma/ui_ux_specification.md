# SGE — Especificação Detalhada de UI/UX e Layouts
**Sistema de Gerenciamento de Estudos (SGE) | Documentação de Engenharia Visual**  
*Guia Completo de Telas, Wireframes Estruturados, Micro-interações e Rastreabilidade de Regras de Negócio*

---

## 1. Princípios de Design e Filosofia Visual

A interface do **SGE** foi concebida sob o paradigma do **Minimalismo Funcional**, seguindo as melhores práticas consagradas por ferramentas de alta densidade de informação e produtividade como **Linear, Notion e Raycast**.

### Diretrizes Centrais da Experiência:
1. **Redução Máxima de Carga Cognitiva:** Telas limpas, sem poluição visual, onde a hierarquia tipográfica e o contraste guiam a atenção do estudante diretamente para prioridades e prazos urgentes.
2. **Feedback Tátil e Imediato (Zero-Latency Feel):** Qualquer alternância de estado (concluir um tema, entregar um trabalho, marcar uma tarefa no planner) é concluída com um único clique e animações de alta precisão (durações entre 150ms e 250ms).
3. **Consistência Geométrica e Espaçamento Base 4/8:**
   - Cantos suavizados unificados com `border-radius: 12px` (`rounded-xl` do Tailwind) para todos os cards, modais e containers;
   - Grade de espaçamentos múltiplos de 4px e 8px para garantir ritmo visual equilibrado.
4. **Acessibilidade e Contraste (WCAG 2.1 AA):**
   - Relação de contraste mínima de 4.5:1 para textos regulares contra o fundo Dark Slate (`#0F172A`);
   - Cores semânticas nunca são o único canal de informação: sempre combinadas com ícones, badges textuais e estados visuais.

---

## 2. Paleta Oficial e Matriz de Contraste

| Token de Design | Código Hexadecimal | Papel no Sistema | Taxa de Contraste | Conformidade WCAG |
| :--- | :--- | :--- | :---: | :---: |
| **Canvas Dark Slate** | `#0F172A` (slate-900) | Fundo base da aplicação | N/A | Fundo |
| **Surface Elevada** | `#1E293B` (slate-800) | Cards, modais e painéis | N/A | Superfície |
| **Bordas Sutis** | `#334155` (slate-700) | Divisores e contornos de cards | 2.1:1 vs Canvas | Delimitador visual |
| **Primary Indigo** | `#6366F1` (indigo-500) | CTAs, botões principais e foco | 4.8:1 vs Canvas | ✅ WCAG AA |
| **Success Emerald** | `#10B981` (emerald-500) | Concluído, sucesso, progresso 100% | 5.2:1 vs Canvas | ✅ WCAG AA |
| **Warning Amber** | `#F59E0B` (amber-500) | Em andamento, atenção | 6.5:1 vs Canvas | ✅ WCAG AAA |
| **Danger Rose** | `#F43F5E` (rose-500) | Prazos críticos, provas, exclusão | 4.9:1 vs Canvas | ✅ WCAG AA |
| **Info Sky Blue** | `#3882F6` (blue-500) | Temas, tópicos, tags gerais | 4.6:1 vs Canvas | ✅ WCAG AA |
| **Text Primary** | `#F8FAFC` (slate-50) | Títulos e textos de alto destaque | 15.6:1 vs Canvas | ✅ WCAG AAA |
| **Text Muted** | `#94A3B8` (slate-400) | Rótulos, metadados e legendas | 5.8:1 vs Canvas | ✅ WCAG AA |

---

## 3. Wireframes Estruturais das Telas Chave

### 3.1 Tela 1: Dashboard Consolidado (`/dashboard`)
*Implementa **RF10** e **UC16** (Painel de Progresso e Métricas Globais).*

```text
+-------------------------------------------------------------------------------------------------------------------------+
| [SGE LOGO]               Buscar cursos, disciplinas, tarefas... [Ctrl+K]                     11 Nov, 2026 | [Avatar]   |
+-------------------+-----------------------------------------------------------------------------------------------------+
|                   |                                                                                                     |
|  [x] Dashboard    |  Olá, Enrico 👋                                                                                     |
|  [ ] Meus Cursos  |  Aqui está o panorama atual dos seus contextos de estudo e prazos críticos da semana.              |
|  [ ] Disciplinas  |                                                                                                     |
|  [ ] Calendário   |  +-------------------+  +-------------------+  +-------------------+  +-------------------+         |
|  [ ] Planner      |  | CURSOS ATIVOS     |  | TEMAS CONCLUÍDOS  |  | TRABALHOS PEND.   |  | PRÓXIMAS PROVAS   |         |
|  [ ] Prazos       |  |  2 Cursos         |  |  18 / 24          |  |  3 Entregas       |  |  1 Avaliação      |         |
|                   |  |  4 Disciplinas    |  |  75% Global       |  |  Mais prox: 2 dias|  |  Em 5 dias (P1)   |         |
|  ---------------  |  +-------------------+  +-------------------+  +-------------------+  +-------------------+         |
|  CONFIGURAÇÕES    |                                                                                                     |
|  [ ] Perfil       |  +------------------------------------------------------+  +-------------------------------------+  |
|  [ ] Dark Mode    |  | CURSOS EM ANDAMENTO                                  |  | PAINEL DE PRAZOS CRÍTICOS (RF08)    |  |
|                   |  |                                                      |  |                                     |  |
|                   |  |  +------------------------------------------------+  |  |  [ROSA] EM 2 DIAS                   |  |
|                   |  |  | Análise e Desenv. de Sistemas - FATEC          |  |  |  Projeto de Banco da ONG            |  |
|                   |  |  |  ( ( 44% ) )   3 Disciplinas | 2025 - 2027         |  |  |  Disciplina: Banco de Dados         |  |
|                   |  |  |  [Em Andamento]                                |  |  |  Temas: MER, Normalização        |  |
|                   |  |  |  --------------------------------------------  |  |  |  -------------------------------  |  |
|                   |  |  |  • Banco de Dados: 33% [Em Andamento]          |  |  |  [ÂMBAR] EM 5 DIAS                  |  |
|                   |  |  |  • Lógica de Prog.: 100% [Concluído]           |  |  |  P1 de Banco de Dados               |  |
|                   |  |  |  • Eng. Software: 0% [Não Iniciado]            |  |  |  Horário: 08:00 | Temas: Norm.      |  |
|                   |  |  +------------------------------------------------+  |  +-------------------------------------+  |
+-------------------+-----------------------------------------------------------------------------------------------------+
```

---

### 3.2 Tela 2: Detalhe da Disciplina (`/disciplinas/[id]`)
*Implementa **RF04**, **RF05**, **RF06** e **UC07 a UC15** (Gestão Completa da Disciplina).*

```text
+-------------------------------------------------------------------------------------------------------------------------+
| [Voltar para Cursos]  Cursos / ADS / Banco de Dados                                                                     |
+-------------------------------------------------------------------------------------------------------------------------+
|                                                                                                                         |
|  BANCO DE DADOS                                                                  [ + Novo Trabalho ]  [ + Nova Prova ]  |
|  Professor: Prof. Alberto Martins | Curso: ADS | 3 Temas Cadastrados                                                    |
|                                                                                                                         |
|  Progresso: [==============================                   ] 33.33%   [ Badge: Em Andamento ]                        |
|                                                                                                                         |
|  [ Abas: [X] Temas Programáticos (3) ]  [ Trabalhos (1) ]  [ Provas (1) ]                                               |
|  ---------------------------------------------------------------------------------------------------------------------  |
|                                                                                                                         |
|  +-------------------------------------------------------------------------------------------------------------------+  |
|  | [ + ] Adicionar novo tema de estudo... [Pressione Enter para salvar]                                  [Adicionar] |  |
|  +-------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                         |
|  [x] Modelagem Entidade-Relacionamento                                    [Concluído]   [Ligado a: 1 Trab]   [⋮]       |
|  ---------------------------------------------------------------------------------------------------------------------  |
|  [ ] Normalização de Dados                                                [Pendente]    [Ligado a: 1 Trab, 1 Prova] [⋮] |
|  ---------------------------------------------------------------------------------------------------------------------  |
|  [ ] Álgebra Relacional e SQL DDL/DML                                     [Pendente]    [Sem vínculos]       [⋮]       |
|                                                                                                                         |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

### 3.3 Tela 3: Organização Semanal / Planner (`/semana`)
*Implementa **RF07**, **UC17**, **UC18** (Planner de 7 dias com base no `ENUM` MySQL).*

```text
+-------------------------------------------------------------------------------------------------------------------------+
| ORGANIZAÇÃO SEMANAL (PLANNER)              [ < Semana Atual: 09 Nov - 15 Nov > ]                    [ + Adicionar Tarefa ]|
+-------------------------------------------------------------------------------------------------------------------------+
| SEGUNDA (1)    | TERÇA (1)      | QUARTA (0)     | QUINTA (0)     | SEXTA (0)      | SÁBADO (0)     | DOMINGO (0)    |
|----------------+----------------+----------------+----------------+----------------+----------------+----------------|
| + Adicionar    | + Adicionar    | + Adicionar    | + Adicionar    | + Adicionar    | + Adicionar    | + Adicionar    |
|                |                |                |                |                |                |                |
| +------------+ | +------------+ |                |                |                |                |                |
| | [x] 20:00  | | | [ ] 19:00  | |                |                |                |                |                |
| | Treino de  | | | Revisar    | |                |                |                |                |                |
| | Lógica     | | | normaliza- | |                |                |                |                |                |
| |            | | | ção        | |                |                |                |                |                |
| | Exercícios | | | Focar na   | |                |                |                |                |                |
| | de repeti- | | | 3FN        | |                |                |                |                |                |
| | ção no URI | | |            | |                |                |                |                |                |
| +------------+ | +------------+ |                |                |                |                |                |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

### 3.4 Modal de Alerta de Exclusão em Cascata (Overlay Global)
*Implementa rigorosamente as regras **RN01**, **RN02** e **RN03**.*

```text
+-----------------------------------------------------------------------------------------+
|                                    BACKDROP ESCURECIDO                                  |
|                                                                                         |
|                 +-----------------------------------------------------+                 |
|                 |  /!\  CONFIRMAR EXCLUSÃO DO CURSO?                  |                 |
|                 +-----------------------------------------------------+                 |
|                 | Você está prestes a excluir o curso:                |                 |
|                 | "Análise e Desenvolvimento de Sistemas"             |                 |
|                 |                                                     |                 |
|                 | [!] ATENÇÃO: AVISO DE CONSEQUÊNCIAS (RN02)          |                 |
|                 | A exclusão deste curso removerá em cascata:         |                 |
|                 |   • 3 Disciplinas ativas                            |                 |
|                 |   • 8 Temas cadastrados                             |                 |
|                 |   • 2 Trabalhos avaliativos                         |                 |
|                 |   • 1 Prova agendada                                |                 |
|                 |                                                     |                 |
|                 | Esta ação é definitiva e não pode ser desfeita.     |                 |
|                 | Deseja realmente prosseguir?                        |                 |
|                 |                                                     |                 |
|                 |         [ Cancelar ]   [ Excluir Curso e Dados ]    |                 |
|                 +-----------------------------------------------------+                 |
|                                                                                         |
+-----------------------------------------------------------------------------------------+
```

---

## 4. Detalhamento de Micro-interações e Estados de Feedback

### 4.1 Alternância do Estado de Tema (**UC09**)
* **Gatilho:** Clique no checkbox de um tema de estudo.
* **Comportamento UI:**
  1. O checkbox executa uma animação de escala de `0.8x` para `1.05x` e estabiliza em `1.0x` (curva `Spring 200ms`);
  2. O preenchimento do checkbox muda instantaneamente de `#1E293B` para `#10B981` (Verde Esmeralda), revelando o ícone `Check`;
  3. O texto do tema ganha um efeito suave de tachado (`line-through`) e transiciona de `#F8FAFC` para `#64748B` em 150ms;
  4. **Recálculo em Tempo Real:** A barra linear de progresso da disciplina se estende suavemente para o novo percentual;
  5. Se o tema for o último pendente ($P = 100\%$), o badge de status da disciplina transiciona de `"Em Andamento"` (Âmbar) para `"Concluído"` (Verde Esmeralda) com um sutil efeito de brilho (`glowPrimary`).

### 4.2 Marcação de Entrega de Trabalho (**UC12**)
* **Gatilho:** Clique no toggle `Entregue` no card de trabalho.
* **Comportamento UI:**
  1. O chip de prazo `"Entrega em X dias"` muda de cor de Rosa Carmim/Âmbar para Verde Esmeralda `"Entregue com Sucesso"`;
  2. O item é reordenado no Painel de Prazos do Dashboard, saindo da lista de pendências críticas.

### 4.3 Alerta Visual de Prazos Críticos (**RF08**)
* Se a data da prova ou trabalho for **menor ou igual a 48 horas**, o card recebe uma borda pulsante sutil em Rosa Carmim (`#F43F5E`) e o rótulo destaca: `"Urgente: Entrega Amanhã"` ou `"Hoje às [Horário]"`.

---

## 5. Rastreabilidade Completa: UI/UX vs. Regras de Negócio e Requisitos

| Requisito / Regra | Onde e Como foi implementado na Prototipação | Decisão de Design e UX |
| :--- | :--- | :--- |
| **RN01 & RN02** | `CascadeDeleteModal` presente nos módulos de Perfil, Cursos e Disciplinas. | Exibição visual obrigatória de contadores consolidados de dependências antes de permitir a exclusão. |
| **RN03** | Modal de exclusão com alerta explícito da árvore hierárquica. | Cores de aviso em Rosa Carmim (`#F43F5E`) reforçando a irreversibilidade da ação. |
| **RN04, RN05, RN06** | Formulários de Prova e Trabalho com seleção multi-select de temas opcionais. | Permite salvar sem vincular temas (exibe tag neutra *"Sem Temas Vinculados"*). Se um tema é excluído, o card do trabalho apenas remove a tag. |
| **RN07 & RN08** | Anéis de progresso SVG e barras lineares nas telas de Dashboard e Disciplinas. | Animação fluida da barra no momento da alternância do tema, sem necessidade de recarregar a tela. |
| **RN14** | Exibição de $0\%$ para cursos sem matérias ou matérias sem temas. | Estado vazio (*Empty State*) elegante: *"Nenhum tema cadastrado ainda. Progresso fixado em 0%."* |
| **RN15** | Badges dinâmicos nos cards: Cinza (0%), Âmbar (1% a 99%) e Verde (100%). | Adoção estrita da fórmula $0 < P < 100$ para cobrir casas decimais sem falhas visuais. |
| **RF07** | Tela de Planner com 7 colunas fixas ordenadas de Segunda a Domingo. | Alinhamento direto com o `ENUM` do MySQL, garantindo previsibilidade de leitura semanal. |
| **RF08** | Widget de Painel de Prazos ordenado cronologicamente no Dashboard. | Ordenação visual ascendente por proximidade da data, destacando prazos imediatos. |
| **RF10** | Grade superior de 4 cards métricos (KPIs) no topo do Dashboard. | Visão executiva resumida acessível no primeiro segundo de carregamento. |

