import { z } from 'zod';

const PositionSchema = z.object({ x: z.number(), y: z.number() });

export const DiagramDocumentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  type: z.enum(['architecture', 'flowchart', 'sequence', 'erd']).default('architecture'),
  nodes: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      subtitle: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      shape: z
        .enum([
          'box',
          'oval',
          'diamond',
          'cylinder',
          'note',
          'text',
          'code',
          'image',
          'draw',
          'line',
        ])
        .optional(),
      groupId: z.string().optional(),
      fields: z.array(z.string()).optional(),
      position: PositionSchema,
      data: z.record(z.unknown()).optional(),
    })
  ),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      target: z.string(),
      label: z.string().optional(),
      style: z.enum(['solid', 'dashed']).optional(),
      routing: z.enum(['elbow', 'straight', 'curve']).optional(),
      sourceField: z.string().optional(),
      targetField: z.string().optional(),
      bidirectional: z.boolean().optional(),
    })
  ),
  groups: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      color: z.string().optional(),
      icon: z.string().optional(),
      parentId: z.string().optional(),
      position: PositionSchema,
      size: z.object({ width: z.number(), height: z.number() }),
    })
  ),
  folder: z.string().optional(),
  comments: z
    .array(
      z.object({
        id: z.string(),
        target: z.string().optional(),
        position: PositionSchema.optional(),
        resolved: z.boolean().optional(),
        messages: z.array(z.object({ author: z.string(), body: z.string(), time: z.string() })),
      })
    )
    .optional(),
  dsl: z.string().default(''),
  notes: z.string().default(''),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export const ImportedDocumentSchema = DiagramDocumentSchema.superRefine((doc, context) => {
  const nodes = new Set(doc.nodes.map((n) => n.id));
  const groups = new Map(doc.groups.map((g) => [g.id, g.parentId]));
  const edges = new Set(doc.edges.map((e) => e.id));
  const invalid = () =>
    context.addIssue({ code: 'custom', message: 'Invalid or duplicate graph references' });
  if (
    nodes.size !== doc.nodes.length ||
    groups.size !== doc.groups.length ||
    edges.size !== doc.edges.length
  )
    invalid();
  for (const node of doc.nodes) {
    if (!node.id || node.id.startsWith('frame:') || (node.groupId && !groups.has(node.groupId)))
      invalid();
  }
  for (const group of doc.groups) {
    const seen = new Set<string>();
    let id: string | undefined = group.id;
    while (id) {
      if (seen.has(id) || !groups.has(id)) {
        invalid();
        break;
      }
      seen.add(id);
      id = groups.get(id);
    }
  }
  if (doc.edges.some((e) => !nodes.has(e.source) || !nodes.has(e.target))) invalid();
});
