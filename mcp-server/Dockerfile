FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY shared-types/package.json ./shared-types/
COPY mcp-server/package.json ./mcp-server/

RUN pnpm install --frozen-lockfile || pnpm install

COPY shared-types ./shared-types
COPY mcp-server ./mcp-server

RUN pnpm --filter @drawx/shared-types build && pnpm --filter @drawx/mcp-server build

EXPOSE 3003
ENV MCP_TRANSPORT=http
CMD ["node", "mcp-server/dist/index.js"]
