# AI Agent Development Rules — DrawX

All AI agents working on this repository must follow these architectural and UI standards.

---

## 1. Frontend Architecture: Atomic Design
Inside `web-ui/src/components/`, organize **all UI components** using Atomic Design:

- **`atoms/`** — Indivisible, reusable primitives with no business logic:
  - Buttons, inputs, badges, tooltips, dividers, icon wrappers, typography labels.
- **`molecules/`** — Simple combinations of atoms functioning together:
  - Search bars, form fields, toolbar button groups, node headers, property rows.
- **`organisms/`** — Complex, self-contained UI sections:
  - Interactive diagram canvas, searchable icon palette sidebar, split-pane DSL & Markdown notes editor, top navigation bar.
- **`templates/` & `pages/`** *(optional)* — Page-level layouts and route views composing organisms.

### Rules
- Never place complex multi-part sections inside `atoms/`.
- Keep `atoms/` and `molecules/` stateless or controlled via props whenever possible.
- **Reusable Device Components:** Any UI component representing a device (e.g., server, mobile, desktop, IoT, router, database node) must be built as a maximally reusable, prop-driven component rather than duplicating device-specific markup.

---

## 2. Styling: Tailwind CSS
- Use **Tailwind CSS** utility classes for all layout, spacing, typography, colors, borders, and dark/light theme styling.
- Avoid custom `.css` files or inline `style={{ ... }}` attributes except where dynamically required by canvas coordinates (e.g., React Flow node/edge positioning).
- Maintain consistent design tokens (spacing, border radius, and surface colors) across all components.

---

## 3. Icons: Premium UI & Architecture Iconography
- **UI Controls:** Use **`lucide-react`** for all interface icons (toolbars, menus, panels, actions, status indicators).
- **System Design & Cloud Icons:** Use **`simple-icons`** and official SVG icon packs (**AWS, GCP, Azure, Kubernetes, Docker, Databases, Queues**) registered in `shared-types/src/icons.ts`.
- Never use raw emoji or low-resolution raster images as UI or architecture icons.

---

## 4. Backend & MCP Server: Modularity & Structure
- **No Bloated Files:** Never put all routes, tool handlers, or database logic into a single file. Split code into small, single-responsibility modules.
- **Follow the Segregated Folder Structure:**
  - `mcp-server/src/tools/` — Separate files per tool domain (e.g., `diagramTools.ts`, `nodeTools.ts`, `iconTools.ts`, `layoutTools.ts`).
  - `websocket/src/` — Standalone root-level WebSocket hub for live client registration and diagram broadcasts.
  - `sync-server/src/` — Separate modules for server bootstrap (`index.ts`), REST routes (`routes/`), and database/storage (`db.ts`).
  - `shared-types/src/` — Separate files for `schema.ts`, `dsl.ts`, and `icons.ts`.
