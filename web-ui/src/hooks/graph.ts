import { MarkerType, Position, type Edge, type Node, type XYPosition } from '@xyflow/react';
import type { DiagramDocument as Doc, DiagramNode } from '@drawx/shared-types';

export const groupKey = (id: string) => 'frame:' + id;
export const absolute = (n: DiagramNode, doc: Doc) => {
  let { x, y } = n.position;
  let parent = n.groupId;
  for (let i = 0; parent && i < doc.groups.length; i++) {
    const g = doc.groups.find((g) => g.id === parent);
    if (!g) break;
    x += g.position.x;
    y += g.position.y;
    parent = g.parentId;
  }
  return { x, y };
};
export function dimensions(n: DiagramNode) {
  const kind = n.shape;
  const [w, h] = n.fields
    ? [230, 50 + n.fields.length * 28]
    : kind === 'note'
      ? [176, 126]
      : kind === 'code'
        ? [260, 140]
        : kind === 'diamond'
          ? [150, 150]
          : kind === 'cylinder'
            ? [142, 92]
            : kind === 'text'
              ? [155, 44]
              : [184, 66];
  return { width: Number(n.data?.width) || w, height: Number(n.data?.height) || h };
}
export function flowNodes(doc: Doc, rename: (id: string, value: string) => void): Node[] {
  const groups = doc.groups.map((item) => ({
    id: groupKey(item.id),
    type: 'groupNode',
    position: item.position,
    ...item.size,
    parentId: item.parentId ? groupKey(item.parentId) : undefined,
    data: { item, rename },
    zIndex: -1,
  }));
  const lifeline = doc.type === 'sequence' ? doc.edges.length * 74 + 45 : 0;
  const nodes = doc.nodes.map((item) => ({
    id: item.id,
    type: 'deviceNode',
    position: item.position,
    ...dimensions(item),
    parentId: item.groupId ? groupKey(item.groupId) : undefined,
    data: { item, rename, lifeline },
    zIndex: 2,
  }));
  return [...groups, ...nodes];
}
export function flowEdges(doc: Doc, dark: boolean): Edge[] {
  const byId = new Map(doc.nodes.map((n) => [n.id, absolute(n, doc)]));
  const grouped = new Set(doc.nodes.filter((n) => n.groupId).map((n) => n.id));
  const color = dark ? '#9ba7be' : '#68758b';
  const marker = { type: MarkerType.ArrowClosed, width: 17, height: 17, color };
  const sequence = doc.type === 'sequence';
  return doc.edges.map((e, i) => {
    const a = byId.get(e.source),
      b = byId.get(e.target);
    const dx = (b?.x ?? 0) - (a?.x ?? 0),
      dy = (b?.y ?? 0) - (a?.y ?? 0);
    const horizontal = Math.abs(dy) < 90 || Math.abs(dx) > Math.max(275, Math.abs(dy) * 1.8);
    const [sourceHandle, targetHandle] = sequence
      ? [Position.Bottom, Position.Bottom]
      : horizontal
        ? dx > 0
          ? [Position.Right, Position.Left]
          : [Position.Left, Position.Right]
        : dy > 0
          ? [Position.Bottom, Position.Top]
          : [Position.Top, Position.Bottom];
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle,
      targetHandle,
      type: 'connector',
      data: {
        entering: !grouped.has(e.source) && grouped.has(e.target),
        routing: e.routing,
        sequenceY: sequence ? 126 + i * 74 : undefined,
      },
      style: {
        stroke: color,
        strokeWidth: 1.6,
        strokeDasharray: e.style === 'dashed' ? '6 5' : undefined,
      },
      label:
        e.label ??
        (e.sourceField && e.targetField ? e.sourceField + ' → ' + e.targetField : undefined),
      markerStart: e.bidirectional ? marker : undefined,
      markerEnd: marker,
      zIndex: 1,
    };
  });
}

export function reparent(node: DiagramNode, point: XYPosition, doc: Doc): DiagramNode {
  const { width, height } = dimensions(node);
  const x = point.x + width / 2,
    y = point.y + height / 2;
  const group = doc.groups
    .slice()
    .reverse()
    .find(
      (g) =>
        !g.parentId &&
        x > g.position.x &&
        x < g.position.x + g.size.width &&
        y > g.position.y &&
        y < g.position.y + g.size.height
    );
  return {
    ...node,
    groupId: group?.id,
    position: { x: point.x - (group?.position.x ?? 0), y: point.y - (group?.position.y ?? 0) },
  };
}

export function removeElements(doc: Doc, selected: Set<string>) {
  const groups = doc.groups
    .filter((g) => !selected.has(groupKey(g.id)))
    .map((g) => {
      if (!g.parentId || !selected.has(groupKey(g.parentId))) return g;
      return { ...g, parentId: undefined, position: absolute({ ...g, groupId: g.parentId }, doc) };
    });
  const nodes = doc.nodes
    .filter((n) => !selected.has(n.id))
    .map((n) => {
      if (!n.groupId || !selected.has(groupKey(n.groupId))) return n;
      return { ...n, groupId: undefined, position: absolute(n, doc) };
    });
  const edges = doc.edges.filter((e) => ![e.id, e.target, e.source].some((id) => selected.has(id)));
  return { ...doc, nodes, edges, groups };
}
