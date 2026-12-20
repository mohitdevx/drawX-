import { describe, it, expect } from 'vitest';
import {
  parseDsl,
  serializeDsl,
  storefront,
  computeAutoLayout,
  exportDiagramBody,
  createDocumentFromTemplate,
} from '@drawx/shared-types';
import { ImportedDocumentSchema } from '../shared-types/src/validate';
import { absolute, removeElements, reparent, groupKey } from '../web-ui/src/hooks/graph';

describe('editor workflows', () => {
  it('retains isolated nodes, duplicate display names, punctuation and subtitles through code edits', () => {
    const doc = storefront();
    doc.nodes = [
      { id: 'plain', label: 'Plain', position: { x: 0, y: 0 } },
      {
        id: 'copy-1',
        label: 'Alpha > "Beta", [1]',
        subtitle: 'two lines\nsecond',
        position: { x: 0, y: 0 },
      },
      { id: 'copy-2', label: 'Alpha > "Beta", [1]', position: { x: 0, y: 0 } },
    ];
    doc.edges = [
      { id: 'edge', source: 'copy-1', target: 'copy-2', label: 'ABC', bidirectional: true },
    ];
    const parsed = parseDsl(serializeDsl(doc));
    expect(parsed.nodes).toEqual(doc.nodes);
    expect(parsed.edges[0]).toMatchObject({
      source: 'copy-1',
      target: 'copy-2',
      label: 'ABC',
      bidirectional: true,
    });
  });
  it('keeps nested group positions relative to their parent', async () => {
    const graph = parseDsl('Network {\nCluster {\nA > B\n}\n}');
    const doc = await computeAutoLayout({ ...storefront(), ...graph });
    const [a] = doc.nodes;
    expect(doc.groups[1].parentId).toBe('network');
    expect(absolute(a, doc).x).toBe(
      a.position.x + doc.groups[0].position.x + doc.groups[1].position.x
    );
    expect(parseDsl(serializeDsl(doc)).groups[1].parentId).toBe('network');
  });
  it('parses ERD tables without turning columns into nodes', () => {
    const base = createDocumentFromTemplate('model', 'saas-erd');
    const graph = parseDsl(base.dsl, base.type);
    expect(graph.nodes).toHaveLength(4);
    expect(graph.nodes[0].fields).toContain('id uuid pk');
    expect(graph.edges[0]).toMatchObject({
      source: 'users',
      sourceField: 'id',
      targetField: 'owner_id',
    });
    expect(parseDsl(serializeDsl({ ...base, ...graph }), base.type)).toEqual(graph);
  });
  it('arranges sequence participants in a single row and preserves message order', async () => {
    const base = createDocumentFromTemplate('flow', 'auth-sequence');
    const graph = parseDsl(base.dsl, base.type);
    const doc = await computeAutoLayout({ ...base, ...graph });
    expect(new Set(doc.nodes.map((n) => n.position.y)).size).toBe(1);
    expect(new Set(doc.nodes.map((n) => n.position.x)).size).toBe(doc.nodes.length);
    expect(doc.edges).toEqual(graph.edges);
  });
  it('moves nodes between figures without changing world coordinates', () => {
    const doc = storefront();
    const node = doc.nodes.find((n) => n.groupId)!;
    const world = absolute(node, doc);
    const ungrouped = removeElements(doc, new Set([groupKey(node.groupId!)]));
    const moved = ungrouped.nodes.find((n) => n.id === node.id)!;
    expect(moved.position).toEqual(world);
    expect(moved.groupId).toBeUndefined();
    expect(reparent(moved, world, doc)).toEqual(node);
    const removed = removeElements(doc, new Set([node.id]));
    expect(removed.edges.every((e) => e.source !== node.id && e.target !== node.id)).toBe(true);
  });
  it('round trips comments and folder data in JSON and rejects broken imports', () => {
    const doc = {
      ...storefront(),
      folder: 'Product',
      comments: [
        { id: 'review', messages: [{ author: 'Reviewer', body: 'Test', time: '2026-12-01' }] },
      ],
    };
    const exported = JSON.parse(exportDiagramBody(doc, 'json'));
    expect(ImportedDocumentSchema.parse(exported)).toEqual(doc);
    expect(ImportedDocumentSchema.safeParse({ ...doc, nodes: [] }).success).toBe(false);
    expect(
      ImportedDocumentSchema.safeParse({
        ...doc,
        groups: doc.groups.map((g) => ({ ...g, parentId: g.id })),
      }).success
    ).toBe(false);
  });
});
