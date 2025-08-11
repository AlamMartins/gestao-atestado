# ---------- base ----------
FROM node:20-alpine AS base
WORKDIR /app

# ---------- deps (com dev) ----------
FROM base AS deps
COPY package*.json ./
RUN npm ci

# ---------- build ----------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- prod deps (somente prod) ----------
FROM base AS prod-deps
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------- runner ----------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# ferramentas para o healthcheck do compose
RUN apk add --no-cache wget

# copia artefatos
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build     /app/dist        ./dist
COPY package*.json ./

# garante permissões (antes de mudar o usuário)
RUN chown -R node:node /app

# usa o usuário 'node' que já existe na imagem oficial
USER node

EXPOSE 3000
CMD ["node", "dist/main.js"]
