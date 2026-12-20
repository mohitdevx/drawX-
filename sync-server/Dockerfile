FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY shared-types/package.json ./shared-types/
COPY websocket/package.json ./websocket/
COPY sync-server/package.json ./sync-server/

RUN pnpm install --frozen-lockfile || pnpm install

COPY shared-types ./shared-types
COPY websocket ./websocket
COPY sync-server ./sync-server

RUN pnpm --filter @drawx/shared-types build && pnpm --filter @drawx/websocket build && pnpm --filter @drawx/sync-server build

EXPOSE 3001
CMD ["node", "sync-server/dist/index.js"]
