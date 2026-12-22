# SGE — Sistema de Gerenciamento de Estudos

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js_18+-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![MySQL](https://img.shields.io/badge/Database-MySQL_8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Language-Python_3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)

O **SGE** é uma aplicação Full Stack desenvolvida para ajudar estudantes a organizarem sua rotina acadêmica. O sistema oferece uma visão clara e hierárquica do progresso em cursos, disciplinas, tópicos de estudo, prazos de trabalhos e avaliações, além de contar com um organizador semanal independente.

> **Aplicação no ar:** [Acesse o SGE em produção](https://sge-gerenciador-de-estudos.vercel.app)

---

## Sobre o Desenvolvimento (Engenharia de Software + Vibe Coding)

Este projeto nasceu com o objetivo de transformar uma necessidade real da rotina de estudos em um produto completo de ponta a ponta. A construção foi conduzida no formato de **Vibe Coding**, utilizando assistência inteligente como ferramenta de aceleração, enquanto todas as decisões de arquitetura, regras de negócio e validações foram guiadas pelos conceitos aprendidos em **Engenharia de Software**:

- **Análise e Modelagem:** levantamento de requisitos, desenho de fluxogramas e modelagem relacional em MySQL com integridade referencial, *views* de cálculo dinâmico e *triggers*.
- **Arquitetura em Camadas:** separação clara entre persistência, regras de negócio na API REST (`FastAPI` + `SQLAlchemy` + `Pydantic`) e interface responsiva (`Next.js` + `TypeScript` + `Tailwind CSS`).
- **Segurança Multiusuário:** autenticação baseada em tokens `JWT`, senhas protegidas com `bcrypt` e isolamento estrito de dados por usuário.
- **Qualidade e Publicação:** suíte de testes automatizados de integração (`pytest`) e deploy contínuo em nuvem (`TiDB Cloud`, `Render` e `Vercel`).

---

## Funcionalidades Principais

- **Estruturação Hierárquica:** Organização clara em `Perfil ➔ Cursos ➔ Disciplinas ➔ Temas / Trabalhos / Provas`.
- **Cálculo Automático de Progresso:** As métricas de conclusão de disciplinas e cursos são recalculadas dinamicamente sem necessidade de inserção manual.
- **Painel de Prazos:** Acompanhamento ordenado de entrega de trabalhos e datas de provas.
- **Planner Semanal Independente:** Grade de planejamento diário (Segunda a Domingo) para tarefas e compromissos do dia a dia.
- **Integridade e Segurança:** Regras rígidas no banco (`ON DELETE CASCADE` e triggers) + autenticação com **JWT** e hash de senha **bcrypt**, garantindo isolamento completo dos dados por usuário.

---

## Tecnologias Utilizadas

### Backend
- **Python 3.11+** com **FastAPI**
- **SQLAlchemy 2.0** (ORM) e **Pydantic** (validação de dados)
- **Alembic** (gerenciamento de migrações de banco)

### Frontend
- **React 18+** / **Next.js** (App Router e TypeScript)
- **Tailwind CSS** (estilização) + **Shadcn UI** (componentes de interface)
- **Lucide Icons** (ícones)

### Banco de Dados
- **MySQL 8.0+** (utilizando a engine InnoDB)
- **HeidiSQL** (cliente recomendado para administração local)

---

## Regras de Métricas e Progresso

O progresso é gerado dinamicamente pelas fórmulas a seguir, sem gravar valores estáticos na tabela:

### Progresso da Disciplina $P(D)$

Seja $T_{total}$ o total de temas de uma disciplina e $T_{concluidos}$ a quantidade de temas finalizados:

$$
P(D) = \begin{cases} 
0\%, & \text{se } T_{total} = 0 \\ 
\left( \frac{T_{concluidos}}{T_{total}} \right) \times 100, & \text{se } T_{total} > 0 
\end{cases}
$$

### Progresso do Curso $P(C)$

Dada a média aritmética do progresso das $N$ disciplinas vinculadas a um curso:

$$
P(C) = \begin{cases} 
0\%, & \text{se } N = 0 \\ 
\frac{\sum_{i=1}^{N} P(D_i)}{N}, & \text{se } N > 0 
\end{cases}
$$

### Status Derivados
- **Não Iniciado:** $P = 0\%$
- **Em Andamento:** $0\% < P < 100\%$
- **Concluído:** $P = 100\%$

---

## Estrutura do Repositório

```text
.
├── backend/              # API FastAPI, modelos SQLAlchemy e rotas
│   ├── app/
│   ├── alembic/
│   └── requirements.txt
├── frontend/             # Aplicação Next.js, páginas e componentes
│   ├── src/
│   └── package.json
├── database/             # Scripts SQL de DDL, views, triggers e dados de teste
│   ├── 01_sge_schema.sql
│   ├── 02_sge_seed_e_testes.sql
│   └── 03_sge_auth_migration.sql
├── prototipacao_figma/   # Design System, Tokens W3C, Layouts e Protótipo Interativo
│   ├── design_tokens.json
│   ├── figma_component_tree.md
│   ├── ui_ux_specification.md
│   ├── figma_tokens_sync.py
│   ├── figma_import_guide.md
│   └── prototype_viewer.html
├── render.yaml           # Blueprint de deploy gratuito do Backend no Render
├── DEPLOY_GRATUITO.md    # Guia passo a passo para deploy (MySQL + Render + Vercel)
└── README.md
```

---

## Como Executar o Projeto Localmente

### Pré-requisitos
- **Python 3.11+**
- **Node.js 18+**
- **MySQL 8.0+** instalado e rodando

### 1. Banco de Dados
1. Abra o seu cliente MySQL (ex: HeidiSQL ou MySQL Workbench).
2. Execute o script em `database/01_sge_schema.sql` para criar a base `sge_db` e suas tabelas/views.
3. *(Se já havia criado o banco antes da autenticação)* Execute `database/03_sge_auth_migration.sql`.
4. *(Opcional)* Execute `database/02_sge_seed_e_testes.sql` para popular a base com dados de teste.

### 2. Backend (FastAPI)
```bash
# Entre na pasta do backend
cd backend

# Crie e ative um ambiente virtual
python -m venv venv
# No Linux/macOS:
source venv/bin/activate
# No Windows:
venv\Scripts\activate

# Instale as dependências
pip install -r requirements.txt

# Inicie o servidor da API
uvicorn app.main:app --reload
```
A documentação interativa da API estará disponível em: `http://localhost:8000/docs`

### 3. Frontend (Next.js)
```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```
Acesse a aplicação no navegador em: `http://localhost:3000`

### 4. Testes Automatizados (Backend)
```bash
cd backend
pip install -r requirements-dev.txt
pytest -v
```

### 5. Deploy Gratuito na Nuvem
Consulte o guia completo em [DEPLOY_GRATUITO.md](./DEPLOY_GRATUITO.md) para publicar o banco MySQL (TiDB Cloud/Aiven), a API (Render) e o Frontend (Vercel).

---

## Roadmap e Próximos Passos

- [x] Modelagem física do banco de dados e views de progresso (Fase 1)
- [x] Prototipação UI/UX e Design System no Figma (Design Tokens W3C, Wireframes e Componentes)
- [x] Construção dos endpoints REST em FastAPI (Fase 2)
- [x] Interface visual com Next.js e Tailwind CSS (Fase 3)
- [x] Testes de integração e validação de regras de negócio (Fase 4)
- [x] Autenticação de usuários e login (JWT + bcrypt + isolamento por usuário)

---

## Licença

Este projeto está sob a licença [MIT](./LICENSE). Sinta-se à vontade para usar e adaptar.
