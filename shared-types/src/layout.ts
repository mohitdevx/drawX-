import ElkModule, { type ElkNode } from 'elkjs/lib/elk.bundled.js';
import type { DiagramDocument, DiagramGroup, DiagramNode } from './schema.js';

type ElkCtor = new () => { layout: (graph: ElkNode) => Promise<ElkNode> };
const ResolvedElk =
  (ElkModule as unknown as { default?: ElkCtor }).default ?? (ElkModule as unknown as ElkCtor);
const elk = new ResolvedElk();

const NODE_WIDTH = 210;
const NODE_HEIGHT = 76;

export async function computeAutoLayout(
  doc: DiagramDocument,
  direction: 'RIGHT' | 'DOWN' = doc.type === 'flowchart' || doc.type === 'sequence'
    ? 'DOWN'
    : 'RIGHT'
): Promise<DiagramDocument> {
  if (doc.type === 'sequence') {
    return {
      ...doc,
      groups: [],
      nodes: doc.nodes.map((node, i) => ({
        ...node,
        groupId: undefined,
        position: { x: i * 310, y: 0 },
      })),
    };
  }
  const groupIds = new Set(doc.groups.map((g) => g.id));

  const buildElkNode = (node: DiagramNode): ElkNode => ({
    id: node.id,
    width:
      Number(node.data?.width) || (node.fields ? 230 : node.shape === 'code' ? 260 : NODE_WIDTH),
    height:
      Number(node.data?.height) ||
      (node.shape === 'diamond' || node.shape === 'note' || node.shape === 'code'
        ? 150
        : NODE_HEIGHT + (node.fields?.length ?? 0) * 28),
  });

  const groupChildrenMap = new Map<string, ElkNode[]>();
  for (const g of doc.groups) {
    groupChildrenMap.set(g.id, []);
  }

  const rootChildren: ElkNode[] = [];
  for (const node of doc.nodes) {
    const elkNode = buildElkNode(node);
    if (node.groupId && groupIds.has(node.groupId)) {
      groupChildrenMap.get(node.groupId)!.push(elkNode);
    } else {
      rootChildren.push(elkNode);
    }
  }

  for (const group of doc.groups) {
    const children = groupChildrenMap.get(group.id) ?? [];
    const siblings = group.parentId ? groupChildrenMap.get(group.parentId) : undefined;
    (siblings ?? rootChildren).push({
      id: `group:${group.id}`,
      layoutOptions: {
        'elk.padding': '[top=50,left=26,bottom=28,right=26]',
        'elk.layered.spacing.nodeNodeBetweenLayers': '92',
        'elk.spacing.nodeNode': '42',
        'elk.algorithm': 'layered',
        'elk.direction': direction,
      },
      children,
    });
  }

  const graph: ElkNode = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': direction,
      'elk.spacing.nodeNode': '48',
      'elk.layered.spacing.nodeNodeBetweenLayers': doc.type === 'erd' ? '178' : '108',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
    },
    children: rootChildren,
    edges: doc.edges.map((e) => ({
      id: e.id,
      sources: [e.source],
      targets: [e.target],
    })),
  };

  const laidOut = await elk.layout(graph);
  const nodePositions = new Map<string, { x: number; y: number }>();
  const groupLayout = new Map<string, { x: number; y: number; width: number; height: number }>();

  function visit(child: ElkNode) {
    if (child.id.startsWith('group:')) {
      const gId = child.id.slice('group:'.length);
      groupLayout.set(gId, {
        x: child.x ?? 40,
        y: child.y ?? 40,
        width: Math.max(child.width ?? 340, 280),
        height: Math.max(child.height ?? 200, 160),
      });
      for (const inner of child.children ?? []) visit(inner);
    } else {
      nodePositions.set(child.id, {
        x: child.x ?? 80,
        y: child.y ?? 80,
      });
    }
  }

  for (const child of laidOut.children ?? []) visit(child);

  const updatedGroups: DiagramGroup[] = doc.groups.map((g) => {
    const box = groupLayout.get(g.id);
    return box
      ? {
          ...g,
          position: { x: box.x, y: box.y },
          size: { width: box.width, height: box.height },
        }
      : g;
  });

  const updatedNodes: DiagramNode[] = doc.nodes.map((n) => {
    const pos = nodePositions.get(n.id);
    return pos ? { ...n, position: pos } : n;
  });

  return {
    ...doc,
    groups: updatedGroups,
    nodes: updatedNodes,
    updatedAt: new Date().toISOString(),
  };
}
