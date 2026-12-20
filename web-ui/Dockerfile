FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY shared-types/package.json ./shared-types/
COPY web-ui/package.json ./web-ui/

RUN pnpm install --frozen-lockfile || pnpm install

COPY shared-types ./shared-types
COPY web-ui ./web-ui

RUN pnpm --filter @drawx/shared-types build && pnpm --filter @drawx/web-ui build

FROM nginx:alpine
COPY --from=build /app/web-ui/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
