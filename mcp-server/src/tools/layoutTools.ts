import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { computeAutoLayout } from '@drawx/shared-types';
import { fetchDiagram, upsertDiagram } from '../client.js';

export function registerLayoutTools(server: McpServer): void {
  server.tool(
    'auto_layout',
    'Automatically arrange nodes and groups using hierarchical elkjs layout',
    {
      diagramId: z.string(),
      direction: z.enum(['RIGHT', 'DOWN']).default('RIGHT'),
    },
    async ({ diagramId, direction }) => {
      const doc = await fetchDiagram(diagramId);
      const laidOut = await computeAutoLayout(doc, direction);
      const saved = await upsertDiagram(laidOut);
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );
}
