# Gestão de Atestados (NestJS + Vue + Docker)

Sistema web para gestão de atestados médicos com:

- Autenticação JWT (sessão 4h), proteção de rotas e perfis (admin/user)  
- Cadastro/listagem de **colaboradores** com CPF BR e status ativo/inativo  
- **Atestados** com seleção de colaborador, data/hora, dias (1–365), **CID via API oficial da OMS (ICD‑11)** e observações  
- UI responsiva (Vue 3 + Vite + Pinia + shadcn/ui)  
- Docker + Docker Compose  
- Testes de backend (Jest)

---

## 📁 Monorepo

```
.
├─ backend/            # NestJS + Mongoose + Swagger
│  ├─ src/
│  ├─ .env             # variáveis do backend (NÃO commitar)
│  ├─ Dockerfile
│  └─ README.md
├─ frontend/           # Vue 3 + Vite + Pinia + shadcn/ui
│  ├─ src/
│  ├─ .env             # VITE_API_URL=...
│  ├─ Dockerfile
│  └─ README.md
└─ docker-compose.yml  # Sobe api (3000) e web (8080)
```

---

## ✅ Requisitos

- **Docker** e **Docker Compose v2**
- (Opcional para dev local) **Node 18+** (recomendado 20)

---

## 🔐 Variáveis de Ambiente

Crie **`backend/.env`** (não commitar). Exemplo:

```ini
# Mongo (Atlas ou local)
MONGODB_URI="mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority&appName=<app>"

# JWT
JWT_SECRET=gestaoAtestados2025
JWT_EXPIRES_IN=4h

# OMS ICD API (OAuth2 Client Credentials)
OMS_TOKEN_URL=https://icdaccessmanagement.who.int/connect/token
OMS_CLIENT_ID=<seu_client_id>
OMS_CLIENT_SECRET=<seu_client_secret>
OMS_API_BASE=https://id.who.int/icd/release/11/2024-01/mms
OMS_LANG=pt

# URL(s) do Frontend permitidas no CORS (separe por vírgula)
FRONTEND_URL=http://localhost:5173,http://localhost:8080

# Email (Gmail) para "Esqueci a senha"
EMAIL=<seu-email-gmail>@gmail.com
EMAIL_PASSWORD="<SENHA_DE_APP_DO_GMAIL>"
MAIL_FROM="Gestão Atestados <no-reply@gestao.com>"

# Server
PORT=3000

# Ambiente
APP_ENV=production

# Mongoose (autoIndex)
AUTO_INDEX=false

# Seed opcional de admin
SEED_ADMIN=true
ADMIN_EMAIL=admin@admin.com
ADMIN_PASSWORD=admin123
```

Crie **`frontend/.env`**:

```ini
VITE_API_URL=http://localhost:3000/api
```

> **Nunca** commite `.env` com segredos. Inclua no repo apenas `.env.example`.

---

## 🌐 Credenciais da API da OMS (ICD‑11)

1. Crie conta e aplicativo em **https://icd.who.int/icdapi**  
2. Copie **Client ID** e **Client Secret** → use em `OMS_CLIENT_ID` e `OMS_CLIENT_SECRET`  
3. O backend já implementa OAuth2 Client Credentials com **cache de token, retry e fallback**.

---

## ✉️ Gmail – “Esqueci a Senha”

- Ative verificação em 2 etapas e gere uma **Senha de App** (App password) para “Mail”:  
  https://myaccount.google.com/apppasswords  
- Use essa senha em `EMAIL_PASSWORD`.  
- `MAIL_FROM` é o nome “bonito” exibido no e-mail.

---

## 🐳 Subir com Docker Compose (API + Web)

Na **raiz** do projeto:

```bash
docker compose up -d --build
docker compose logs -f api
```

- **API**: http://localhost:3000  
  - **Swagger**: http://localhost:3000/api/docs
- **Frontend**: http://localhost:8080

Parar tudo:
```bash
docker compose down
```

> Subir apenas a API: `docker compose up -d --build api`  
> Subir apenas o frontend: `docker compose up -d --build web`

---

## 🧪 Testes (Backend)

```bash
cd backend
npm install
npm run test
```

Resultado esperado: `Test Suites: X passed, 0 failed`.

---

## 💻 Rodar em Desenvolvimento (sem Docker)

### Backend
```bash
cd backend
npm install
npm run start:dev
# API: http://localhost:3000
# Swagger: http://localhost:3000/api/docs
```

### Frontend
`frontend/.env`:
```ini
VITE_API_URL=http://localhost:3000/api
```

```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

---

## 🛣️ Fluxo de Uso

1) **Autenticação**  
   - Registre usuário (ou ative `SEED_ADMIN=true` no backend para criar admin)  
   - Login → sessão JWT 4h  
   - “Esqueci a senha” envia e-mail com link direto de redefinição

2) **Colaboradores**  
   - Cadastre **nome, CPF, data de nascimento, cargo**  
   - Lista com **busca (nome/CPF)**, filtro **ativo/inativo**, paginação

3) **Atestados**  
   - Novo atestado: **colaborador (autocomplete)**, data/hora, dias (1–365)  
   - **CID** via busca **OMS** (autocomplete em tempo real)  
   - Observações opcionais

---

## 🔎 Endpoints Principais

- `POST /api/auth/register`  
- `POST /api/auth/login`  
- `POST /api/auth/forgot-password`  
- `POST /api/auth/reset-password`  

- `GET  /api/users/health` (público)  
- `GET  /api/users/me` (JWT)  

- `GET  /api/colaboradores` (JWT, filtros/paginação)  
- `POST /api/colaboradores` (JWT)  

- `GET  /api/atestados` (JWT, filtros/paginação/ordenação)  
- `POST /api/atestados` (JWT)  

- `GET  /api/cids/search?q=...` (JWT) → **OMS ICD**

> Documentação completa no **Swagger**: `/api/docs`.

---

## 🛡️ Produção & Segurança

- Use `APP_ENV=production` e `AUTO_INDEX=false`
- Ajuste `FRONTEND_URL` com todos os domínios/origins do frontend (separe por vírgulas)
- Proteja segredos (`.env`) e use secrets/CI no deploy
- Utilize HTTPS em produção

---

## 🧰 Troubleshooting

- **403/401 na OMS** → confira `OMS_CLIENT_ID/SECRET` e escopo `icdapi_access`  
- **CORS** → inclua as URLs do frontend em `FRONTEND_URL` (ex.: `http://localhost:5173,http://localhost:8080`)  
- **E-mail não chega** → use **App Password** do Gmail (link acima)  
- **Portas ocupadas** → altere `PORT` no backend e `VITE_API_URL` no frontend  
- **Falha no build Docker** → rode os comandos na **raiz** e garanta os `.env` presentes

---

## 📄 Licença

Projeto entregue para avaliação técnica.

---

## ✅ Checklist dos Entregáveis

- [x] Código em repositório público  
- [x] Docker Compose (API + Web)  
- [x] Integração **OMS ICD** com OAuth2 + cache/retry/fallback  
- [x] README com instalação/execução + instruções das credenciais OMS  
- [x] Testes backend passando (`npm run test`)  
- [x] Funcionalidades principais completas
