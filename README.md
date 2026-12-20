# DrawX

DrawX is a system design and diagramming workspace built around a Model Context Protocol (MCP) server and a live-synced React web UI. AI agents can generate and update architecture diagrams via MCP tools while you inspect and edit them in real time in the browser.

## Project Structure

```text
drawX/
├── mcp-server/      # MCP server (stdio & Streamable HTTP) for AI diagram tools
├── websocket/       # Standalone WebSocket hub for live canvas sync
├── sync-server/     # Fastify REST API + SQLite persistence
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

## Run the editor

Use Node 24 and pnpm. From the repository root, run `pnpm install` followed by `pnpm dev:web`. Open [DrawX](http://localhost:3000). The editor works on its own with IndexedDB storage. The DrawX mark opens the file browser, where you can create a blank file, try a template or import a file.

For the full stack, start `MCP_TRANSPORT=http pnpm dev:all` in place of the web-only command. The default ports are 3000 for the editor, 3001 for the REST API, 3002 for WebSockets and 3003 for HTTP MCP at `/mcp`. Run `pnpm build` after changing shared code to update the packages used by the services.

The sync server is intended for a trusted workspace. It has no account or file permissions. Anyone who can reach it can access and modify its files. Sharing a link requires access to the same server. A localhost link works on the same computer. To connect a separately hosted front end, set `VITE_SYNC_API_URL` and `VITE_WS_URL` in the web UI environment.

## Editor guide

| Action | How |
| --- | --- |
| Read and write notes | Choose Document or Both, then Edit. The document supports Markdown, checklists and links to figures. |
| Find tools | Press `/` to search tools and icons. Press `?` for the keyboard guide. |
| Draw | Click or drag a shape. Drag handles to resize it. Double-click a label to rename it. |
| Connect | Press `A` and select two nodes, or drag a connection handle. Select the line for its label and routing options. |
| Organize | Use `F` to draw a figure around nodes. In the notes editor, use the figure control to insert a link that focuses the canvas. |
| Work with code | Choose Diagram code, select the diagram type and apply with Ctrl or Cmd + Enter. Applying can rearrange the graph. |
| Review | Use `C` to pin a comment. The file menu opens version history and theme settings. |
| Generate | Open Generate with Ollama and a text model running locally on port 11434. Review or edit the generated code before creating a file or replacing the current diagram. |
| Keep an editable copy | Export a DrawX JSON file. It includes positions, embedded drawings, images, notes and comments. Diagram code describes the graph and omits binary assets and canvas positions. |

Each browser keeps up to 15 local snapshots per file. The server checks the browser's last known file revision at save time. If two editors save against the same revision, the second editor receives a local conflict copy. Use the file browser to compare it with the server file. After a failed network save, reload to reconnect and look for an offline copy. Merge edits manually. Live cursor traffic stays out of the saved document.

## Design references and coverage

The document and canvas layout follows the workflows shown in [Eraser's editor screenshots](https://files.readme.io/c5ee838-Canvas.png). The [insert menu](https://docs.eraser.io/insert-menu), [freeform tools](https://docs.eraser.io/freeform-diagrams), [figures](https://docs.eraser.io/figures) and [figure links](https://docs.eraser.io/figure-embeds) informed the canvas controls. DrawX uses its own graph model and supports a subset of the [architecture](https://docs.eraser.io/architecture-diagram-syntax), [entity relationship](https://docs.eraser.io/erd-syntax) and [sequence](https://docs.eraser.io/sequence-diagram-syntax) syntax. For a starting point, open a template and inspect Diagram code.

The local editor has a smaller scope than [Eraser's collaboration and integration suite](https://docs.eraser.io/). Managed accounts, permissions, cloud discovery, repository sync, BPMN, and Office and Visio exports are outside this implementation.

Brand assets in `web-ui/public/icons/` come from [SVG Logos](https://github.com/gilbarbara/logos) via the CC0 Iconify package. Additional technology marks come from [Simple Icons](https://simpleicons.org/).

## Checks

Run `pnpm build`, `pnpm test`, and `pnpm lint`. The tests cover code round trips, graph edits, layout, imports, icon search and SQLite persistence. To exercise live collaboration, open a server file in two browser windows and compare edits, cursors and comments.
