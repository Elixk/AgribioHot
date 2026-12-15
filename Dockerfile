# One image for every role: setup (migrations and seed), api, worker and web.
# Build arg NPM_REGISTRY switches the npm registry (e.g. https://registry.npmmirror.com in mainland China).
# Build arg OFFLINE_BUILD=true skips apt-get and installs from pre-populated .npm-cache/.
FROM node:24-trixie-slim AS base
ARG OFFLINE_BUILD=false
WORKDIR /app
# pg_dump for the optional database backups (skipped in offline air-gapped environments).
RUN if [ "$OFFLINE_BUILD" != "true" ]; then \
      apt-get update \
      && apt-get install -y --no-install-recommends postgresql-client ca-certificates \
      && rm -rf /var/lib/apt/lists/*; \
    fi

FROM base AS build
ARG NPM_REGISTRY=
ARG OFFLINE_BUILD=false
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY packages/backend/package.json packages/backend/
COPY packages/contracts/package.json packages/contracts/
COPY industry/package.json industry/
COPY site/package.json site/
COPY modules/sections/package.json modules/sections/
COPY .npm-cache /tmp/npm-cache
RUN if [ "$OFFLINE_BUILD" = "true" ]; then \
      npm ci --offline --cache /tmp/npm-cache --no-audit --no-fund; \
    else \
      npm ci --no-audit --no-fund ${NPM_REGISTRY:+--registry=$NPM_REGISTRY}; \
    fi
COPY . .
RUN npm run build -w @aihot/web && npm prune --omit=dev --no-audit --no-fund && rm -rf /tmp/npm-cache

FROM base
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app /app
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.ts"]
