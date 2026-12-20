FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY shared-types/package.json ./shared-types/
COPY websocket/package.json ./websocket/

RUN pnpm install --frozen-lockfile || pnpm install

COPY shared-types ./shared-types
COPY websocket ./websocket

RUN pnpm --filter @drawx/shared-types build && pnpm --filter @drawx/websocket build

EXPOSE 3002
CMD ["node", "websocket/dist/index.js"]
