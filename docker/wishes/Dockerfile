## Stage 1 — build : compile les bindings natifs de better-sqlite3
FROM node:20-alpine AS build

RUN apk add --no-cache python3 make g++

WORKDIR /build
COPY package.json ./
# better-sqlite3 n'a pas besoin de package-lock.json pour l'install prod ;
# on fait un `npm install --omit=dev` déterministe sur le fichier package.json.
RUN npm install --omit=dev --no-audit --no-fund \
 && npm cache clean --force

COPY server.js ./

## Stage 2 — runtime : image fine sans les outils de build
FROM node:20-alpine

RUN apk add --no-cache curl \
 && rm -rf /var/cache/apk/*

WORKDIR /app

COPY --from=build /build /app

ENV NODE_ENV=production
ENV PORT=4000
ENV HOST=0.0.0.0
ENV SQLITE_PATH=/data/wishes.sqlite

# Dossier persistant monté via docker-compose
RUN mkdir -p /data

EXPOSE 4000
VOLUME ["/data"]

HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=5s \
  CMD curl -fsS http://localhost:4000/api/wishes/healthz || exit 1

CMD ["node", "server.js"]
