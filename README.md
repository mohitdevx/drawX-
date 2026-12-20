# DrawX

DrawX is a system design and diagramming workspace built around a Model Context Protocol (MCP) server and a live-synced React web UI. AI agents can generate and update architecture diagrams via MCP tools while you inspect and edit them in real time in the browser.

## Project Structure

```text
drawX/
├── mcp-server/      # MCP server (stdio & Streamable HTTP) for AI diagram tools
├── sync-server/     # Fastify REST API + SQLite persistence
│   └── src/
│       └── websocket/ # Dedicated WebSocket hub for live canvas sync
├── web-ui/          # React + Vite + React Flow + CodeMirror 6 frontend
├── shared-types/    # Shared graph schemas, DSL parser, and icon registry
├── specs.md         # Architecture and technical specification
└── RULES.md         # Development and UI standards
```

## Core Capabilities

- **Live Two-Way Sync:** Changes made by an AI agent over MCP stream to the web canvas over WebSockets, and manual edits in the UI stay readable by the agent.
- **Diagram-as-Code & Visual Canvas:** Edit diagrams visually with React Flow or through a split-pane DSL and Markdown notes editor.
- **Auto-Layout:** Uses `elkjs` to arrange nodes, nested groups, and connectors cleanly.
- **Architecture Icons:** Shared icon registry using `lucide-react`, `simple-icons`, and cloud provider SVGs (AWS, GCP, Azure, Kubernetes).

## Documentation

- [specs.md](./specs.md) — Full system architecture, tech stack, and folder responsibilities.
- [RULES.md](./RULES.md) — Frontend Atomic Design, Tailwind CSS, icon, and backend modularity rules.
