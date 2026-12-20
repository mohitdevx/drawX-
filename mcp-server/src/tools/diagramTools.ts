import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { computeAutoLayout, exportDiagramBody, parseDsl } from '@drawx/shared-types';
import { deleteDiagramById, fetchDiagram, fetchDiagrams, upsertDiagram } from '../client.js';

export function registerDiagramTools(server: McpServer): void {
  server.tool(
    'list_diagrams',
    'List all saved diagrams in the DrawX workspace',
    {},
    async () => {
      const diagrams = await fetchDiagrams();
      const summary = diagrams.map((d) => ({
        id: d.id,
        title: d.title,
        type: d.type,
        nodeCount: d.nodes.length,
        edgeCount: d.edges.length,
        updatedAt: d.updatedAt,
      }));
      return { content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }] };
    }
  );

  server.tool(
    'get_diagram',
    'Fetch the full canonical diagram document (nodes, edges, groups, DSL, notes)',
    { id: z.string() },
    async ({ id }) => {
      const doc = await fetchDiagram(id);
      return { content: [{ type: 'text', text: JSON.stringify(doc, null, 2) }] };
    }
  );

  server.tool(
    'create_diagram',
    'Create or replace a diagram from Eraser-style DSL and Markdown notes, automatically laid out with elkjs',
    {
      id: z.string(),
      title: z.string(),
      type: z.enum(['architecture', 'flowchart', 'sequence', 'erd']).default('architecture'),
      dsl: z.string().default(''),
      notes: z.string().default(''),
    },
    async ({ id, title, type, dsl, notes }) => {
      const { nodes, edges, groups } = parseDsl(dsl);
      const laidOut = await computeAutoLayout({
        id,
        title,
        type,
        nodes,
        edges,
        groups,
        dsl,
        notes,
        updatedAt: new Date().toISOString(),
      });
      const saved = await upsertDiagram(laidOut);
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'apply_dsl',
    'Update an existing diagram by compiling Eraser-style DSL and running hierarchical auto-layout',
    {
      id: z.string(),
      dsl: z.string(),
    },
    async ({ id, dsl }) => {
      const existing = await fetchDiagram(id);
      const { nodes, edges, groups } = parseDsl(dsl);
      const laidOut = await computeAutoLayout({
        ...existing,
        nodes,
        edges,
        groups,
        dsl,
      });
      const saved = await upsertDiagram(laidOut);
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'update_notes',
    'Update the Markdown design doc notes attached to a diagram',
    {
      id: z.string(),
      notes: z.string(),
    },
    async ({ id, notes }) => {
      const existing = await fetchDiagram(id);
      const saved = await upsertDiagram({ ...existing, notes });
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'export_diagram',
    'Export a diagram to json, dsl, mermaid, or markdown format',
    {
      id: z.string(),
      format: z.enum(['json', 'dsl', 'mermaid', 'markdown']).default('mermaid'),
    },
    async ({ id, format }) => {
      const doc = await fetchDiagram(id);
      return { content: [{ type: 'text', text: exportDiagramBody(doc, format) }] };
    }
  );

  server.tool(
    'delete_diagram',
    'Delete a diagram from the workspace',
    { id: z.string() },
    async ({ id }) => {
      await deleteDiagramById(id);
      return { content: [{ type: 'text', text: JSON.stringify({ deleted: true, id }) }] };
    }
  );
}
