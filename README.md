# Medical Certificate Management System (NestJS + Vue + Docker)

A full-stack web application for managing employee medical certificates, featuring:

- JWT authentication (4h session), route protection and role-based access (admin/user)
- Employee registration and listing with Brazilian CPF and active/inactive status
- Medical certificates with employee selection, date/time, sick days (1–365), **ICD-11 lookup via official WHO API** and notes
- Responsive UI (Vue 3 + Vite + Pinia + shadcn/ui)
- Docker + Docker Compose
- Backend test suite (Jest)

---

## 📁 Monorepo Structure

```
.
├─ backend/            # NestJS + Mongoose + Swagger
│  ├─ src/
│  ├─ .env             # Backend environment variables (do NOT commit)
│  ├─ Dockerfile
│  └─ README.md
├─ frontend/           # Vue 3 + Vite + Pinia + shadcn/ui
│  ├─ src/
│  ├─ .env             # VITE_API_URL=...
│  ├─ Dockerfile
│  └─ README.md
└─ docker-compose.yml  # Starts api (3000) and web (8080)
```

---

## ✅ Requirements

- **Docker** and **Docker Compose v2**
- (Optional for local dev) **Node 18+** (20 recommended)

---

## 🔐 Environment Variables

Create **`backend/.env`** (do not commit). Example:

```ini
# MongoDB (Atlas or local)
MONGODB_URI="mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority&appName=<app>"

# JWT
JWT_SECRET=gestaoAtestados2025
JWT_EXPIRES_IN=4h

# WHO ICD API (OAuth2 Client Credentials)
OMS_TOKEN_URL=https://icdaccessmanagement.who.int/connect/token
OMS_CLIENT_ID=<your_client_id>
OMS_CLIENT_SECRET=<your_client_secret>
OMS_API_BASE=https://id.who.int/icd/release/11/2024-01/mms
OMS_LANG=en

# Allowed frontend URL(s) for CORS (comma-separated)
FRONTEND_URL=http://localhost:5173,http://localhost:8080

# Email (Gmail) for "Forgot Password"
EMAIL=<your-gmail>@gmail.com
EMAIL_PASSWORD="<GMAIL_APP_PASSWORD>"
MAIL_FROM="Medical Certificates <no-reply@certificates.com>"

# Server
PORT=3000

# Environment
APP_ENV=production

# Mongoose (autoIndex)
AUTO_INDEX=false

# Optional admin seed
SEED_ADMIN=true
ADMIN_EMAIL=admin@admin.com
ADMIN_PASSWORD=admin123
```

Create **`frontend/.env`**:

```ini
VITE_API_URL=http://localhost:3000/api
```

> **Never** commit `.env` files containing secrets. Only include `.env.example` in the repository.

---

## 🌐 WHO ICD-11 API Credentials

1. Create an account and register an application at **https://icd.who.int/icdapi**
2. Copy the **Client ID** and **Client Secret** → set them as `OMS_CLIENT_ID` and `OMS_CLIENT_SECRET`
3. The backend implements OAuth2 Client Credentials flow with **token caching, retry logic and fallback**.

---

## ✉️ Gmail – Forgot Password

- Enable 2-Step Verification and generate an **App Password** for "Mail":
  https://myaccount.google.com/apppasswords
- Use that password as `EMAIL_PASSWORD`.
- `MAIL_FROM` is the display name shown in the email.

---

## 🐳 Running with Docker Compose (API + Web)

From the **project root**:

```bash
docker compose up -d --build
docker compose logs -f api
```

- **API**: http://localhost:3000
  - **Swagger**: http://localhost:3000/api/docs
- **Frontend**: http://localhost:8080

Stop all services:
```bash
docker compose down
```

> Run only the API: `docker compose up -d --build api`
> Run only the frontend: `docker compose up -d --build web`

---

## 🧪 Tests (Backend)

```bash
cd backend
npm install
npm run test
```

Expected output: `Test Suites: X passed, 0 failed`.

---

## 💻 Running in Development (without Docker)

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

## 🛣️ Usage Flow

1. **Authentication**
   - Register a user (or enable `SEED_ADMIN=true` in the backend to seed an admin account)
   - Login → 4h JWT session
   - "Forgot password" sends an email with a direct reset link

2. **Employees**
   - Register **name, CPF (Brazilian ID), date of birth, job title**
   - List with **search (name/CPF)**, **active/inactive** filter and pagination

3. **Medical Certificates**
   - New certificate: **employee (autocomplete)**, date/time, sick days (1–365)
   - **ICD code** via **WHO** real-time autocomplete search
   - Optional notes

---

## 🔎 Main Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

- `GET  /api/users/health` (public)
- `GET  /api/users/me` (JWT)

- `GET  /api/colaboradores` (JWT, filters/pagination)
- `POST /api/colaboradores` (JWT)

- `GET  /api/atestados` (JWT, filters/pagination/sorting)
- `POST /api/atestados` (JWT)

- `GET  /api/cids/search?q=...` (JWT) → **WHO ICD-11**

> Full documentation available via **Swagger**: `/api/docs`.

---

## 🛡️ Production & Security

- Use `APP_ENV=production` and `AUTO_INDEX=false`
- Set `FRONTEND_URL` with all allowed frontend domains/origins (comma-separated)
- Protect secrets (`.env`) and use secrets/CI variables in deployment
- Always use HTTPS in production

---

## 🧰 Troubleshooting

- **403/401 from WHO API** → check `OMS_CLIENT_ID/SECRET` and the `icdapi_access` scope
- **CORS errors** → add frontend URLs to `FRONTEND_URL` (e.g. `http://localhost:5173,http://localhost:8080`)
- **Email not received** → use a Gmail **App Password** (link above)
- **Port conflicts** → change `PORT` in the backend and `VITE_API_URL` in the frontend accordingly
- **Docker build failure** → run commands from the **project root** and make sure all `.env` files are present

---

## 📄 License

Project submitted for technical evaluation.

---

## ✅ Deliverables Checklist

- [x] Code in a public repository
- [x] Docker Compose setup (API + Web)
- [x] WHO ICD-11 integration with OAuth2 + caching/retry/fallback
- [x] README with setup/run instructions and WHO API credentials guide
- [x] Backend tests passing (`npm run test`)
- [x] All core features implemented
