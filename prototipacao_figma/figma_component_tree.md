# SGE — Árvore de Componentes e Estrutura de Telas no Figma
**Sistema de Gerenciamento de Estudos (SGE) | Arquitetura UI/UX de Prototipação**  
*Documento de Mapeamento de Componentes, Variantes, Propriedades e Fluxos Interativos*

---

## 1. Visão Geral da Arquitetura de Design System (Figma)

A biblioteca de componentes do SGE foi estruturada seguindo os princípios de **Atomic Design** adaptados para interfaces de alta produtividade (inspirado no Linear e Raycast), utilizando **Figma Variants**, **Component Properties** (boolean, text, swap instance) e **Auto Layout 5.0** em todas as camadas.

```
Figma Master Library (SGE Design System)
├── 01. Foundations (Tokens, Cores, Tipografia, Elevações, Grid 8pt)
├── 02. Primitives / Atoms (Botões, Badges, Inputs, Checkboxes, Anéis SVG)
├── 03. Molecules (Linhas de Temas, Cards de Tarefa Semanal, Linha de Prazos)
├── 04. Organisms (Cards de Curso, Grade Semanal, Modal de Exclusão Cascata)
└── 05. Screens & Templates (Dashboard, Cursos, Detalhe Disciplina, Planner, Perfil)
```

---

## 2. Biblioteca de Componentes Atômicos (Primitives)

### 2.1 Botões (`_Atoms/Button`)
* **Auto Layout:** Horizontal | `padding: 8px 16px` | `gap: 8px` | `border-radius: 12px (rounded-xl)`
* **Variantes de Estilo:**
  * `Variant=Primary`: Fundo `#6366F1` (Índigo), Texto `#FFFFFF` (Bold 14px), Sombra `elevation/glowPrimary`.
  * `Variant=Secondary`: Fundo `#1E293B`, Borda `1px solid #334155`, Texto `#F8FAFC`.
  * `Variant=Ghost`: Fundo transparente, Texto `#94A3B8`, Hover `#334155` (10% opacidade).
  * `Variant=Destructive`: Fundo `#F43F5E` (Rosa Carmim), Texto `#FFFFFF`, Sombra `elevation/glowCritical`.
* **Variantes de Estado:** `State = Default | Hover | Pressed | Disabled | Loading`.
* **Component Properties:**
  * `hasLeadingIcon` (Boolean) ➔ Instância do Lucide Icon (ex: `Plus`, `Trash2`, `Check`).
  * `label` (Text) ➔ Texto dinâmico do botão.
  * `hasTrailingIcon` (Boolean) ➔ Instância de ícone secundário (ex: `ChevronRight`).

---

### 2.2 Badges e Chips Semânticos (`_Atoms/Badge`)
Implementam a derivação dinâmica de status exigida pelas regras **RN15** e **RF08**.
* **Auto Layout:** Horizontal | `padding: 4px 10px` | `gap: 6px` | `border-radius: 9999px (full)`
* **Tipografia:** `Inter Semibold 12px`, `letter-spacing: 0.02em`
* **Variantes de Status:**
  * `Status=Não Iniciado`: Fundo `rgba(148, 163, 184, 0.12)`, Borda `1px solid rgba(148, 163, 184, 0.3)`, Texto `#94A3B8` (Ponto cinza `●`).
  * `Status=Em Andamento`: Fundo `rgba(245, 158, 11, 0.12)`, Borda `1px solid rgba(245, 158, 11, 0.3)`, Texto `#F59E0B` (Ponto âmbar pulsante `●`).
  * `Status=Concluído`: Fundo `rgba(16, 185, 129, 0.12)`, Borda `1px solid rgba(16, 185, 129, 0.3)`, Texto `#10B981` (Ícone `CheckCircle2` 12px).
  * `Status=Crítico / Prova`: Fundo `rgba(244, 63, 94, 0.12)`, Borda `1px solid rgba(244, 63, 94, 0.3)`, Texto `#F43F5E` (Ícone `Clock` ou `AlertTriangle`).
  * `Status=Info / Tema`: Fundo `rgba(56, 130, 246, 0.12)`, Borda `1px solid rgba(56, 130, 246, 0.3)`, Texto `#3882F6` (Tag de tema associado).

---

### 2.3 Indicador Circular de Progresso SVG (`_Atoms/ProgressRing`)
Responsável pela visualização gráfica dos percentuais calculados pelas fórmulas $P(C)$ e $P(D)$ (**RF09**, **RN07**, **RN08**, **RN14**).
* **Geometria SVG:** 
  * Diâmetro do Frame: `64px` (Card) | `120px` (Destaque do Dashboard).
  * Raio $r = 26px$ (para $64px$) ➔ Circunferência $C = 2 \times \pi \times 26 \approx 163.36px$.
  * `stroke-dasharray`: $163.36$
  * `stroke-dashoffset`: $163.36 \times (1 - P/100)$
  * `stroke-width`: `6px` | `stroke-linecap: round`
* **Cores Dinâmicas por Faixa de Progresso:**
  * $P = 0\%$: Trilha cinza `#334155` (sem arco colorido preenchido).
  * $0\% < P < 100\%$: Arco gradiente Âmbar (`#F59E0B`) para Índigo (`#6366F1`).
  * $P = 100\%$: Arco Verde Esmeralda (`#10B981`) completo.
* **Texto Central:** Tipografia monoespaçada `JetBrains Mono Semibold 14px`, exibindo `"P%"`.

---

### 2.4 Barra Linear de Progresso (`_Atoms/LinearProgressBar`)
* **Dimensões:** Altura `6px` | Largura `Fill Container` | `border-radius: 9999px`
* **Camada de Fundo (Track):** Cor `#334155`
* **Camada Ativa (Fill):** Cor `#6366F1` (ou `#10B981` se 100%), transição suave de largura.

---

### 2.5 Controles de Formulário e Interação
* **Checkbox Tátil (`_Atoms/Checkbox`):**
  * Dimensões: `20x20px` | `border-radius: 6px`
  * `Checked=False`: Fundo `#1E293B`, Borda `1.5px solid #475569`.
  * `Checked=True`: Fundo `#10B981` (Verde Esmeralda), Ícone `Check` branco `#FFFFFF`. Micro-interação de escala no Figma (`Smart Animate: Spring 200ms`).
* **Input Text / Date / Time (`_Atoms/InputField`):**
  * Auto Layout: `padding: 10px 14px` | `border-radius: 12px` | Fundo `#1E293B` | Borda `1px solid #334155`.
  * Tipografia: `Inter Regular 14px` | Placeholder `#64748B`.
  * Foco ativo: Borda `#6366F1` com box-shadow de foco sutil.

---

## 3. Biblioteca de Moléculas e Organismos

### 3.1 Card de Métrica Consolidada (`_Molecules/MetricCard`)
* **Uso:** Cabeçalho do Dashboard (**RF10**).
* **Estrutura:** Auto Layout Vertical | `padding: 20px` | Fundo `#1E293B` | Borda `1px solid #334155` | `border-radius: 12px`.
* **Sub-elementos:**
  1. Linha superior: Ícone temático (em container circular `rgba(..., 0.1)`) + Badge de variação/status;
  2. Valor grande: `32px Bold #F8FAFC` (monoespaçado para números);
  3. Rótulo: `13px Medium #94A3B8` (ex: "Disciplinas Ativas", "Temas Concluídos", "Provas Agendadas").

---

### 3.2 Card de Curso (`_Organisms/CourseCard`)
* **Uso:** Módulo de Cursos (**RF02**, **UC03**, **UC04**).
* **Estrutura:** Grid/Card com cabeçalho, corpo e rodapé.
* **Sub-elementos:**
  1. **Cabeçalho:** Nome do Curso (`18px Semibold #F8FAFC`), Instituição (`13px #94A3B8`), Menu de contexto `...` (Editar / Excluir);
  2. **Corpo Central:** `ProgressRing (64px)` à esquerda + Métricas à direita (Total de Disciplinas, Período de Datas);
  3. **Barra de Status:** Badge de status derivado da View (`vw_progresso_curso`);
  4. **Rodapé:** Botão de ação secundário "Ver Disciplinas (N) ➔".

---

### 3.3 Linha de Tema (`_Molecules/ThemeItemRow`)
* **Uso:** Visão detalhada de Disciplina (**RF04**, **UC07**, **UC08**, **UC09**).
* **Estrutura:** Auto Layout Horizontal | `padding: 12px 16px` | Fundo `#1E293B` | `border-radius: 10px` | Hover `#334155`.
* **Sub-elementos:**
  1. `Checkbox` tátil de conclusão rápida (**UC09**: alternância binária `False <-> True`);
  2. Título do Tema (`14px Medium #F8FAFC`, se concluído ganha efeito tachado e cor `#64748B`);
  3. Tags de relacionamento: Pill indicando se está associado a trabalho ou prova;
  4. Ações rápidas no hover: Ícone `Edit` e Ícone `Trash2`.

---

### 3.4 Card de Trabalho com Prazo (`_Molecules/AssignmentCard`)
* **Uso:** Painel de Prazos e Disciplina (**RF05**, **RF08**, **UC10**, **UC11**, **UC12**).
* **Estrutura:**
  * Indicador de Prazo: Chip com contagem regressiva em destaque (ex: `"Entrega em 2 dias"`, `"Hoje às 23:59"`).
  * Título da Entrega e Disciplina pai;
  * Lista de chips de Temas vinculados ($N:N$ opcional — **RN06**);
  * Switch de marcação rápida `Pendente / Entregue`.

---

### 3.5 Card de Prova Agendada (`_Molecules/ExamCard`)
* **Uso:** Painel de Prazos e Disciplina (**RF06**, **RF08**, **UC13**, **UC14**, **UC15**).
* **Estrutura:**
  * Borda esquerda destacada em Rosa Carmim (`#F43F5E`);
  * Data e Horário em destaque com ícone `Calendar`;
  * Lista de Temas que cairão na prova (**RN05**: exibe tags dos temas ou badge *"Conteúdo Geral"* se sem temas);
  * Switch de status `Pendente / Concluída`.

---

### 3.6 Grade e Card da Organização Semanal (`_Organisms/WeeklyPlanner`)
* **Uso:** Planner Livre (**RF07**, **UC17**, **UC18**).
* **Estrutura:** 7 Colunas verticais correspondentes ao `ENUM` do banco:
  `['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']`.
* **Componente de Coluna (`WeeklyDayColumn`):**
  * Cabeçalho: Nome do dia (ex: "Segunda") + Contador de tarefas do dia + Botão rápido `+ Adicionar`;
  * Lista de `WeeklyTaskCard` ordenados por horário:
    * Tag de Horário (ex: `19:00`);
    * Título da atividade;
    * Observação opcional (texto atenuado);
    * Checkbox de finalização diária (**UC18**).

---

### 3.7 Modal de Alerta de Exclusão em Cascata (`_Organisms/CascadeDeleteModal`)
* **Uso:** Implementação visual estrita das regras **RN01** e **RN02** (Confirmação Explícita e Aviso de Consequências).
* **Estrutura:** Modal centralizado com backdrop escurecido (`rgba(15, 23, 42, 0.8)` com `backdrop-filter: blur(8px)`).
* **Destaque Visual:**
  * Ícone superior: `AlertTriangle` em container Rosa Carmim (`#F43F5E`);
  * Título: `"Confirmar Exclusão de [Entidade]?"`;
  * **Painel de Consequências (RN02):** Box com fundo escuro e borda de alerta listando exatamente os registros dependentes que serão apagados em cascata:
    * `• 3 Disciplinas vinculadas`
    * `• 14 Temas de estudo`
    * `• 4 Trabalhos agendados`
    * `• 2 Provas marcadas`
  * Mensagem de alerta: *"Esta operação é irreversível e removerá todos os dados dependentes conforme a integridade hierárquica do sistema."*
  * Botões de Ação: `Cancelar` (Ghost) e `Excluir Definitivamente` (Destructive Rose).

---

## 4. Estrutura Detalhada das Telas Prototipadas (Figma Frames)

Todas as telas utilizam o Frame padrão **Desktop 1440 x 900px** com layout dividido em:
1. **Sidebar Lateral Fixa (260px):** Navegação principal com logo SGE, menu de rotas e card compacto do Perfil;
2. **TopBar Superior (72px):** Breadcrumb da navegação, indicador de data atual e botão de ação rápida `+ Novo`;
3. **Canvas Principal de Conteúdo (1180px):** Auto Layout responsivo com scroll vertical.

---

### Tela 1: Dashboard Consolidado (`/dashboard`)
* **Objetivo:** Cumprir **RF10** e **UC16** (Visão Executiva do Estudante).
* **Composição:**
  1. **Seção de Boas-Vindas:** Saudação personalizada com base no Perfil do estudante + Data formatada;
  2. **Grade de 4 Métricas (KPIs):**
     * Card 1: *Cursos & Disciplinas Ativas* (Ícone `BookOpen`);
     * Card 2: *Taxa Geral de Progresso* (Progresso ponderado em Anel 64px);
     * Card 3: *Trabalhos Pendentes* (Contador numérico + prazo mais próximo);
     * Card 4: *Próximas Provas* (Alerta rosa carmim com contagem regressiva em dias).
  3. **Visão Dividida (2 Colunas):**
     * **Coluna Esquerda (60%):** Cards dos Cursos Ativos com anéis de progresso SVG, badges de status derivado e lista rápida das disciplinas;
     * **Coluna Direita (40%):** Widget do Painel de Prazos (**RF08**) com a linha do tempo cronológica das entregas e provas dos próximos 15 dias.

---

### Tela 2: Módulo Cursos & Disciplinas (`/cursos`)
* **Objetivo:** Cumprir **RF02**, **RF03**, **UC03**, **UC04**, **UC05**, **UC06**.
* **Composição:**
  1. Barra de Ações: Título "Meus Cursos", busca por texto, filtro de status ("Todos", "Em Andamento", "Concluídos") e botão `+ Novo Curso`;
  2. Grade de Cursos (Cards expansíveis):
     * Cada card exibe o progresso médio do curso $P(C)$, período de vigência e badges;
     * Área expansível listando as disciplinas filhas: Nome da disciplina, professor responsável, barra de progresso linear e status derivado;
     * Botão direto para cadastrar nova disciplina vinculada ao curso (**UC05**).

---

### Tela 3: Detalhe e Gestão da Disciplina (`/disciplinas/[id]`)
* **Objetivo:** Cumprir **RF04**, **RF05**, **RF06**, **UC07 a UC15**.
* **Composição:**
  1. **Banner da Disciplina:** Nome, Curso pai (breadcrumb), Nome do Professor, Barra de progresso da disciplina $P(D)$ e Badge de Status;
  2. **Navegação em Abas (Tabs):**
     * **Aba 1: Temas Programáticos (`/temas`):** Lista completa de tópicos de estudo. Checkboxes de 1 clique para alternar estado Concluído (**UC09**), input inline para adição rápida de novo tema (**UC07**);
     * **Aba 2: Trabalhos & Entregas (`/trabalhos`):** Cards de trabalhos com data de entrega, horário, status e chips de temas relacionados (**RN06**);
     * **Aba 3: Provas & Avaliações (`/provas`):** Cards de provas com data, horário e seleção de temas que farão parte da matéria da prova (**RN05**).

---

### Tela 4: Organização Semanal / Planner (`/semana`)
* **Objetivo:** Cumprir **RF07**, **UC17**, **UC18**.
* **Composição:**
  1. Cabeçalho com seletor de semana e atalho rápido "Hoje";
  2. Grade de 7 Colunas verticais (Segunda a Domingo);
  3. Cards de compromisso com marcadores visuais de horário;
  4. Checkbox tátil para riscar tarefa cumprida no dia (**UC18**);
  5. Modal/Drawer rápido de inserção: Título, Dia da Semana (`ENUM`), Horário e Observações.

---

### Tela 5: Módulo Perfil do Estudante (`/perfil`)
* **Objetivo:** Cumprir **RF01**, **UC01**, **UC02**.
* **Composição:**
  1. Card de Identificação com Avatar gerado pelas iniciais e badges de resumo acadêmico;
  2. Formulário de Dados Pessoais: Nome completo, Data de Nascimento (com cálculo dinâmico da idade em anos) e E-mail;
  3. Zona de Perigo (Danger Zone): Botão para exclusão de conta/perfil disparando o **Modal de Alerta de Exclusão em Cascata** com todas as dependências contabilizadas.

---

## 5. Fluxos de Interatividade e Prototipagem no Figma (Smart Animate)

| Gatilho (Trigger) | Origem | Ação / Transição | Destino / Efeito |
| :--- | :--- | :--- | :--- |
| **On Click** no Checkbox do Tema | Linha de Tema | `Smart Animate (Ease Out 150ms)` | Alterna checkbox para verde, risca o texto e recalcula dinamicamente a barra de progresso da disciplina e do curso. |
| **On Click** no Botão "+ Novo Curso" | TopBar / Cursos | `Open Overlay (Center, Backdrop Blur)` | Abre o modal de cadastro de curso com validação de datas (`data_termino >= data_inicio`). |
| **On Click** no Ícone Excluir Curso | Menu do Curso | `Open Overlay (Center)` | Abre o **Modal de Exclusão em Cascata (RN01/RN02)** com contadores reais de dependências. |
| **On Click** no Switch de Entrega | Card de Trabalho | `Smart Animate (Spring 200ms)` | Alterna badge de "Pendente" para "Entregue" e remove o alerta crítico do painel de prazos. |
| **On Click** em um dia do Planner | Coluna Semanal | `Open Overlay` | Abre formulário rápido para adicionar tarefa no dia selecionado. |

