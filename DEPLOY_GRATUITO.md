# Guia de Deploy Gratuito — SGE

Este guia mostra como publicar o **SGE** na nuvem sem custos iniciais usando:
- **Banco de Dados (MySQL 8.0 compatível):** [TiDB Cloud](https://tidbcloud.com/) *(Starter gratuito, sem cartão de crédito)*
- **Backend (FastAPI):** [Render](https://render.com/) *(plano Free)*
- **Frontend (Next.js):** [Vercel](https://vercel.com/) *(plano Hobby gratuito)*

---

## 1. Banco de Dados MySQL na Nuvem (TiDB Cloud Starter)

1. Crie uma conta gratuita no **[TiDB Cloud](https://tidbcloud.com/)** (não exige cartão de crédito).
2. Crie um cluster **TiDB Cloud Starter** (gratuito, `5 GiB`).
3. No painel do cluster, clique em **Connect** e anote as credenciais:
   - `DB_HOST`
   - `DB_PORT` (geralmente `4000`)
   - `DB_USER`
   - `DB_PASSWORD` (clique em *Generate Password* se ainda não tiver)
4. Abra o **SQL Editor** dentro do próprio painel do TiDB Cloud (ou conecte via HeidiSQL com SSL ativado) e execute o script completo:
   - `database/04_sge_schema_tidb.sql`

> **Dica:** O backend já possui suporte nativo a conexão TLS/SSL (`DB_SSL=true`), exigida pelo TiDB Cloud.

---

## 2. Backend FastAPI no Render

O repositório já contém o arquivo [`render.yaml`](./render.yaml) configurado.

1. Acesse [Render](https://render.com/) e clique em **New + ➔ Blueprint** (ou **Web Service**).
2. Conecte o repositório `enricobarbaresco/sge-gerenciador-de-estudos`.
3. Preencha as variáveis de ambiente solicitadas:
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`
   - `DB_NAME`: `sge_db`
   - `DB_SSL`: `true`
   - `JWT_SECRET_KEY`: gerada automaticamente pelo Render (ou informe uma string aleatória longa)
   - `CORS_ORIGINS`: por enquanto coloque `http://localhost:3000` *(você atualizará com a URL da Vercel no passo 3)*
4. Após o deploy, teste `https://sua-api.onrender.com/health` — deve retornar `{"status":"ok","database":"connected"}`.

*(Observação: no plano Free do Render, a API entra em hibernação após ~15 minutos sem uso e leva ~30s para responder à primeira requisição.)*

---

## 3. Frontend Next.js na Vercel

1. Acesse [Vercel](https://vercel.com/) e clique em **Add New... ➔ Project**.
2. Importe o repositório `enricobarbaresco/sge-gerenciador-de-estudos`.
3. Em **Root Directory**, selecione `frontend`.
4. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_API_URL` = `https://sua-api.onrender.com` *(sem barra `/` no final)*
5. Clique em **Deploy**.
6. Copie a URL gerada pela Vercel (ex.: `https://sge-estudos.vercel.app`) e volte ao **Render ➔ Environment** para atualizar:
   - `CORS_ORIGINS` = `https://sge-estudos.vercel.app`

Pronto! Qualquer pessoa poderá criar uma conta em `/cadastro` e gerenciar seus próprios estudos com segurança.
