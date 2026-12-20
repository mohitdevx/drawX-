# DrawX — System Design & Architecture Specification

## 1. Overview
**DrawX** is an AI-native, Eraser.io-style system design and diagramming workspace. It pairs a **Model Context Protocol (MCP) server** with an interactive **Web UI** connected through a **real-time WebSocket sync server**, allowing AI agents to generate or modify diagrams while users inspect and edit them live in the browser.

---

## 2. System Architecture & Data Flow

1. **AI Client (IDE / Agent)** connects to the **MCP Server** over `stdio` or Streamable HTTP.
2. **MCP Server** validates tool calls with `zod`, updates the canonical diagram graph/DSL, and sends mutations to the **Sync Server**.
3. **Sync Server** persists state in **SQLite** and broadcasts updates over **WebSockets (`ws`)** to all connected browser tabs.
4. **Web UI** renders the live canvas, supports manual drag-and-drop/DSL/notes editing, and sends user edits back to the Sync Server so the AI always sees the latest state.

---

## 3. Recommended Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Language** | TypeScript | End-to-end type safety across MCP, backend, and frontend |
| **MCP Server** | `@modelcontextprotocol/sdk` + `zod` | Official MCP server with strict tool schemas (`stdio` + Streamable HTTP) |
| **Sync & Storage** | Fastify + `ws` + SQLite (`better-sqlite3`) | Low-latency WebSocket broadcast, REST API, and local persistence |
| **Web UI** | React + Vite + Tailwind CSS | Fast client-side SPA for heavy canvas interactions |
| **Canvas Engine** | React Flow (`@xyflow/react`) | Structured system-design nodes, nested groups, smart connectors, minimap |
| **Auto-Layout** | `elkjs` | Hierarchical layout and edge routing for AI-generated diagrams |
| **Code & Notes** | CodeMirror 6 | Split-pane Diagram-as-Code DSL and Markdown notes editor |
| **Icons** | `lucide-react` + `simple-icons` + AWS/GCP/Azure/K8s SVGs | Searchable icon manifest shared between MCP and Web UI |
| **Export** | `html-to-image` | Export diagrams to SVG and PNG |

---

## 4. Segregated Folder Structure

Each service is isolated into its own directory with independent dependencies and responsibilities:

```text
drawX/
├── mcp-server/              # Standalone MCP server for AI tool execution
│   ├── src/
│   │   ├── index.ts         # MCP server entry point (stdio / Streamable HTTP)
│   │   ├── tools/           # Diagram mutation, layout, and icon search tools
│   │   └── client.ts        # HTTP/WS client communicating with sync-server
│   ├── package.json
│   └── tsconfig.json
│
├── sync-server/             # Backend REST API, WebSocket hub, and persistence
│   ├── src/
│   │   ├── index.ts         # Fastify server entry point
│   │   ├── websocket.ts     # WebSocket room/broadcast handler
│   │   └── db.ts            # SQLite persistence & diagram history
│   ├── package.json
│   └── tsconfig.json
│
├── web-ui/                  # Frontend React + React Flow + CodeMirror app
│   ├── src/
│   │   ├── components/      # Canvas, Icon Palette, Toolbar, DSL & Notes Editor
│   │   ├── hooks/           # WebSocket sync and elkjs auto-layout hooks
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── shared-types/            # Canonical graph schema, DSL parser, icon manifest
│   ├── src/
│   │   ├── schema.ts        # Node, Edge, Group, and Document types
│   │   ├── dsl.ts           # Diagram-as-Code parser & serializer
│   │   └── icons.ts         # Searchable cloud/system icon registry
│   ├── package.json
│   └── tsconfig.json
│
└── specs.md                 # Architecture & folder specification
```

### Folder Responsibilities
- **`mcp-server/`**: Exposes AI tools (`create_diagram`, `add_node`, `connect_nodes`, `group_nodes`, `apply_dsl`, `auto_layout`, `search_icons`, `update_notes`, `export_diagram`).
- **`sync-server/`**: Owns real-time state synchronization, WebSocket broadcasts, and SQLite storage.
- **`web-ui/`**: Renders the interactive canvas, searchable icon sidebar, split-pane DSL/Markdown editor, and SVG/PNG export.
- **`shared-types/`**: Single source of truth for diagram JSON schemas, DSL syntax, and icon identifiers.
