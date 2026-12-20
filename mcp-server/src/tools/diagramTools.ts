import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ICON_CATALOG, parseDsl } from '@drawx/shared-types';
import { upsertDiagram } from '../client.js';

export function registerDiagramTools(server: McpServer): void {
  server.tool(
    'create_diagram',
    {
      id: z.string(),
      title: z.string(),
      type: z.enum(['architecture', 'flowchart', 'sequence', 'erd']).default('architecture'),
      dsl: z.string().default(''),
      notes: z.string().default('')
    },
    async ({ id, title, type, dsl, notes }) => {
      const { nodes, edges } = parseDsl(dsl);
      const doc = await upsertDiagram({
        id,
        title,
        type,
        nodes,
        edges,
        groups: [],
        dsl,
        notes,
        updatedAt: new Date().toISOString()
      });
      return { content: [{ type: 'text', text: JSON.stringify(doc, null, 2) }] };
    }
  );

  server.tool(
    'search_icons',
    { query: z.string() },
    async ({ query }) => {
      const q = query.toLowerCase();
      const matches = ICON_CATALOG.filter(
        (icon) => icon.name.toLowerCase().includes(q) || icon.category.toLowerCase().includes(q)
      );
      return { content: [{ type: 'text', text: JSON.stringify(matches, null, 2) }] };
    }
  );
}
