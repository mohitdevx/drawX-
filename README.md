# DrawX

Local-first system design and architecture diagramming workspace combining a React Flow canvas, a Diagram-as-Code DSL & Markdown editor, real-time WebSocket synchronization, and a Model Context Protocol (MCP) server for AI-assisted diagramming.

---

## Architecture

```text
AI Client (stdio / Streamable HTTP :3003)
   │
   ▼
mcp-server ──HTTP──▶ sync-server (:3001, SQLite WAL) ──HTTP──▶ websocket (:3002)
                           ▲                                           │
                           └─────────────── REST + WS ─────────────────┘
                                                │
                                                ▼
                                         web-ui (:3000 / :5173)
```

| Package | Path | Responsibility | Default Port |
| --- | --- | --- | --- |
| `@drawx/web-ui` | `web-ui/` | React 19, Vite 6, React Flow, CodeMirror 6, Tailwind CSS v4 | `3000` (dev) / `5173` (Docker) |
| `@drawx/sync-server` | `sync-server/` | Fastify 5 REST API and SQLite (`better-sqlite3`, WAL mode) persistence | `3001` |
| `@drawx/websocket` | `websocket/` | Standalone `ws` hub for live diagram updates, workspace events, presence, and cursors | `3002` |
| `@drawx/mcp-server` | `mcp-server/` | MCP server (`stdio` & stateless Streamable HTTP at `/mcp`) with Zod-validated tools | `3003` (HTTP mode) |
| `@drawx/shared-types` | `shared-types/` | Canonical `DiagramDocument` schema, Zod validation, DSL parser/serializer, `elkjs` layout, 114-icon catalog, 5 templates | — |

Supporting directories:
- `tests/` — Vitest unit and integration tests (`project-config`, `shared-types`, `sync-server`, `editor`, `websocket`).
- [specs.md](./specs.md) & [RULES.md](./RULES.md) — Architecture specification and codebase conventions.

---

## Prerequisites

- **Node.js** `24+`
- **pnpm**
- **Docker & Docker Compose** *(optional, for containerized deployment)*

---

## Quick Start

### Local Development

```bash
pnpm install
pnpm build
```

**Full stack (Web UI + Sync API + WebSocket + HTTP MCP):**

```bash
MCP_TRANSPORT=http pnpm dev:all
```

Open [http://localhost:3000](http://localhost:3000).

**Web editor only (standalone with browser IndexedDB):**

```bash
pnpm dev:web
```

Individual services can also be started separately: `pnpm dev:ws`, `pnpm dev:sync`, `pnpm dev:mcp`, and `pnpm dev:web`.

### Docker Compose

```bash
cp .env.example .env
docker compose up -d --build
```

Services listen on:
- Web UI: `http://localhost:5173` (`WEB_UI_PORT`)
- Sync REST API: `http://localhost:3001` (`SYNC_PORT`)
- WebSocket Hub: `ws://localhost:3002` (`WS_PORT`)
- HTTP MCP Endpoint: `http://localhost:3003/mcp` (`MCP_PORT`)

---

## MCP Server Configuration

`@drawx/mcp-server` supports **13 tools** across diagram management (`list_diagrams`, `get_diagram`, `create_diagram`, `apply_dsl`, `update_notes`, `export_diagram`, `delete_diagram`), graph editing (`add_node`, `delete_node`, `connect_nodes`, `group_nodes`), layout (`auto_layout`), and iconography (`search_icons`).

Except for `search_icons`, all MCP tools require `sync-server` running at `SYNC_SERVER_URL` (default `http://localhost:3001`).

### Stdio Mode (Recommended for Local IDE / CLI Clients)

Build the workspace (`pnpm build`), ensure `sync-server` and `websocket` are running, and point your client to the compiled entrypoint:

```json
{
  "mcpServers": {
    "drawx": {
      "command": "node",
      "args": ["/absolute/path/to/drawX/mcp-server/dist/index.js"],
      "env": {
        "MCP_TRANSPORT": "stdio",
        "SYNC_SERVER_URL": "http://localhost:3001"
      }
    }
  }
}
```

### Streamable HTTP Mode

When running `MCP_TRANSPORT=http pnpm dev:all` or `docker compose up -d`, point HTTP-capable MCP clients to:

```json
{
  "mcpServers": {
    "drawx": {
      "url": "http://localhost:3003/mcp"
    }
  }
}
```

Health check: `GET http://localhost:3003/health`.

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `SYNC_PORT` / `SYNC_HOST` | `3001` / `0.0.0.0` | Bind port and host for `@drawx/sync-server` |
| `DATABASE_PATH` | `./data/drawx.db` | SQLite database file path (relative to `sync-server` working directory) |
| `WS_PORT` | `3002` | Listen port for `@drawx/websocket` |
| `WS_HUB_URL` | `http://localhost:3002` | WebSocket hub URL called by `sync-server` for broadcasts |
| `MCP_TRANSPORT` | `stdio` | MCP transport mode (`stdio` or `http`) |
| `MCP_PORT` / `MCP_HOST` | `3003` / `0.0.0.0` | Listen port and host when `MCP_TRANSPORT=http` |
| `SYNC_SERVER_URL` | `http://localhost:3001` | Base URL of `sync-server` used by `mcp-server` |
| `VITE_SYNC_API_URL` | `${protocol}//${host}:3001` | Browser REST endpoint override for `web-ui` |
| `VITE_WS_URL` | `${ws\|wss}://${host}:3002` | Browser WebSocket endpoint override for `web-ui` |
| `WEB_UI_PORT` | `5173` | Host port mapped to `web-ui` in `docker-compose.yaml` |

> **Security Note:** `sync-server` does not implement user accounts, authentication, or per-file permissions. Deploy it only on trusted local or private networks.

---

## Workspace Features & Shortcuts

- **Diagram Types:** `architecture`, `flowchart`, `sequence`, and `erd` (entity-relationship tables with column links).
- **Split Workspace:** Switch between **Document**, **Both**, and **Canvas** views. Notes support GitHub-flavored Markdown, interactive task checklists, and `[Label](#figure-<id>)` links that focus the corresponding canvas group.
- **Diagram-as-Code:** Toggle **Diagram code**, select a diagram type, and compile with `Ctrl/Cmd + Enter`.
- **Canvas Controls:**
  - `/` — Search insertable shapes, tools, and architecture icons (`?` opens full shortcut list)
  - `V` / `H` — Select / Pan
  - `R` / `O` — Rectangle / Ellipse
  - `A` / `L` — Connector / Freehand Line
  - `D` / `T` / `N` / `F` — Pencil / Text / Sticky Note / Figure Group
  - `C` — Pin comment thread (`1` fits canvas)
- **Local AI Generation:** Click **Generate** with a local [Ollama](http://127.0.0.1:11434) instance running on port `11434` to draft or revise diagrams.
- **Versioning, Conflicts & Exports:**
  - Each browser keeps up to 15 local IndexedDB snapshots per file.
  - Concurrent edits against an older server revision (`X-DrawX-Base`) create a separate local `(conflict copy)` instead of overwriting work.
  - Export diagrams as **PNG**, **SVG**, **Mermaid** (`.mmd`), **Diagram code** (`.eraser`), **Markdown** (`.md`), or **DrawX JSON** (`.json`, which preserves positions, embedded drawings, images, notes, and comments).

---

## Verification

```bash
pnpm build   # Compile shared-types, backend services, MCP server, and web-ui
pnpm lint    # Run oxlint and eslint across all workspace files
pnpm test    # Run Vitest suite (config, DSL/layout/icons, SQLite, editor, websocket)
```