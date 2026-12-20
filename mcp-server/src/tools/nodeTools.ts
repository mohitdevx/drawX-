import { serializeDsl, type DiagramDocument } from '@drawx/shared-types';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { fetchDiagram, upsertDiagram } from '../client.js';

export function registerNodeTools(server: McpServer): void {
  server.tool(
    'add_node',
    'Add or update a node inside a diagram',
    {
      diagramId: z.string(),
      nodeId: z.string(),
      label: z.string(),
      subtitle: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      shape: z.enum(['box', 'oval', 'diamond', 'cylinder', 'note']).optional(),
      groupId: z.string().optional(),
      x: z.number().default(120),
      y: z.number().default(120),
    },
    async ({ diagramId, nodeId, label, subtitle, icon, color, shape, groupId, x, y }) => {
      const doc = await fetchDiagram(diagramId);
      const filtered = doc.nodes.filter((n) => n.id !== nodeId);
      filtered.push({
        id: nodeId,
        label,
        subtitle,
        icon,
        color,
        shape,
        groupId,
        position: { x, y },
      });

      const saved = await syncGraph({ ...doc, nodes: filtered });
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'delete_node',
    'Remove a node and its connected edges from a diagram',
    {
      diagramId: z.string(),
      nodeId: z.string(),
    },
    async ({ diagramId, nodeId }) => {
      const doc = await fetchDiagram(diagramId);
      const saved = await syncGraph({
        ...doc,
        nodes: doc.nodes.filter((n) => n.id !== nodeId),
        edges: doc.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      });
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'connect_nodes',
    'Connect two nodes with a directed or dashed edge',
    {
      diagramId: z.string(),
      source: z.string(),
      target: z.string(),
      label: z.string().optional(),
      style: z.enum(['solid', 'dashed']).default('solid'),
      bidirectional: z.boolean().default(false),
    },
    async ({ diagramId, source, target, label, style, bidirectional }) => {
      const doc = await fetchDiagram(diagramId);
      const edgeId = `${source}->${target}`;
      const filtered = doc.edges.filter((e) => e.id !== edgeId);
      filtered.push({ id: edgeId, source, target, label, style, bidirectional });

      const saved = await syncGraph({ ...doc, edges: filtered });
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );

  server.tool(
    'group_nodes',
    'Create a visual container group (e.g. VPC, Cluster) around a list of node IDs',
    {
      diagramId: z.string(),
      groupId: z.string(),
      label: z.string(),
      color: z.string().default('blue'),
      icon: z.string().optional(),
      nodeIds: z.array(z.string()),
    },
    async ({ diagramId, groupId, label, color, icon, nodeIds }) => {
      const doc = await fetchDiagram(diagramId);
      const idSet = new Set(nodeIds);
      const updatedNodes = doc.nodes.map((n) => (idSet.has(n.id) ? { ...n, groupId } : n));
      const filteredGroups = doc.groups.filter((g) => g.id !== groupId);
      filteredGroups.push({
        id: groupId,
        label,
        color,
        icon,
        position: { x: 40, y: 40 },
        size: { width: 420, height: 260 },
      });

      const saved = await syncGraph({
        ...doc,
        groups: filteredGroups,
        nodes: updatedNodes,
      });
      return { content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }] };
    }
  );
}

function syncGraph(doc: DiagramDocument) {
  return upsertDiagram({ ...doc, dsl: serializeDsl(doc) });
}
