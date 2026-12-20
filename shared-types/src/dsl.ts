import type { DiagramEdge, DiagramNode } from './schema.js';

export function parseDsl(dsl: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
  const nodesMap = new Map<string, DiagramNode>();
  const edges: DiagramEdge[] = [];

  for (const rawLine of dsl.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;

    const edgeMatch = line.match(/^([a-zA-Z0-9_-]+)\s*->\s*([a-zA-Z0-9_-]+)(?:\s*:\s*(.+))?$/);
    if (edgeMatch) {
      const [, source, target, label] = edgeMatch;
      if (!nodesMap.has(source)) {
        nodesMap.set(source, { id: source, label: source, position: { x: 0, y: 0 } });
      }
      if (!nodesMap.has(target)) {
        nodesMap.set(target, { id: target, label: target, position: { x: 0, y: 0 } });
      }
      edges.push({
        id: `${source}-${target}-${edges.length + 1}`,
        source,
        target,
        label: label?.trim()
      });
    }
  }

  return { nodes: Array.from(nodesMap.values()), edges };
}
