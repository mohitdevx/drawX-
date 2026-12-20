import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { searchIcons } from '@drawx/shared-types';

export function registerIconTools(server: McpServer): void {
  server.tool(
    'search_icons',
    'Search available AWS, GCP, Azure, Kubernetes, database, messaging, and generic system design icons',
    {
      query: z.string().describe('Search keyword (e.g. aws, postgres, redis, kubernetes, kafka)'),
      category: z
        .enum(['aws', 'gcp', 'azure', 'kubernetes', 'database', 'messaging', 'network', 'generic'])
        .optional(),
    },
    async ({ query, category }) => {
      const matches = searchIcons(query, category);
      return { content: [{ type: 'text', text: JSON.stringify(matches, null, 2) }] };
    }
  );
}
