# Gestão de Atestados – Backend (NestJS + MongoDB)

API em NestJS para gestão de colaboradores e atestados com **integração real** à API da OMS (ICD-11), autenticação JWT (4h), Swagger e fluxo completo de redefinição de senha via e-mail.

## Tecnologias

- Node.js 20 + TypeScript
- NestJS
- MongoDB (Atlas ou container local)
- Swagger (`/api/docs`)
- JWT (expira em 4h)
- OMS ICD-11 (OAuth2 Client Credentials) com cache + retry + fallback
- E-mail (Gmail App Password) para reset de senha

---

## Variáveis de ambiente

Crie `./backend/.env` com:

```ini
# Mongo
MONGODB_URI="mongodb+srv://<usuario>:<senha>@<host>/<db>?retryWrites=true&w=majority"

# JWT
JWT_SECRET=gestaoAtestados2025
JWT_EXPIRES_IN=4h

# OMS ICD API (OAuth2 Client Credentials)
OMS_TOKEN_URL=https://icdaccessmanagement.who.int/connect/token
OMS_CLIENT_ID=SEU_CLIENT_ID
OMS_CLIENT_SECRET=SEU_CLIENT_SECRET
OMS_API_BASE=https://id.who.int/icd/release/11/2024-01/mms
OMS_LANG=pt

# URL Front END
FRONTEND_URL=http://localhost:5173

# E-mail (Gmail)
EMAIL=seu.email@gmail.com
EMAIL_PASSWORD="SUA_APP_PASSWORD_GMAIL"
MAIL_FROM="Gestão Atestados <no-reply@gestao.com>"

# Server
PORT=3000
APP_ENV=production
AUTO_INDEX=false

# Seed opcional
SEED_ADMIN=false
ADMIN_EMAIL=admin@admin.com
ADMIN_PASSWORD=admin123
