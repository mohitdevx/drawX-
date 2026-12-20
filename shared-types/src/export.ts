import type { DiagramDocument } from './schema.js';

export type ExportFormat = 'json' | 'dsl' | 'mermaid';

export function exportDiagramBody(doc: DiagramDocument, format: ExportFormat = 'json'): string {
  if (format === 'json') {
    return JSON.stringify(
      {
        id: doc.id,
        title: doc.title,
        type: doc.type,
        nodes: doc.nodes,
        edges: doc.edges,
        groups: doc.groups,
        notes: doc.notes,
        updatedAt: doc.updatedAt
      },
      null,
      2
    );
  }

  if (format === 'dsl') {
    if (doc.dsl.trim()) return doc.dsl;
    return doc.edges
      .map((edge) => (edge.label ? `${edge.source} -> ${edge.target}: ${edge.label}` : `${edge.source} -> ${edge.target}`))
      .join('\n');
  }

  const lines = ['flowchart LR'];
  for (const node of doc.nodes) {
    lines.push(`  ${node.id}["${node.label}"]`);
  }
  for (const edge of doc.edges) {
    lines.push(edge.label ? `  ${edge.source} -->|"${edge.label}"| ${edge.target}` : `  ${edge.source} --> ${edge.target}`);
  }
  return lines.join('\n');
}
