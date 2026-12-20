import type { DiagramDocument } from './schema.js';
import { serializeDsl } from './dsl.js';

export type ExportFormat = 'json' | 'dsl' | 'mermaid' | 'markdown';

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
        dsl: doc.dsl,
        notes: doc.notes,
        updatedAt: doc.updatedAt,
      },
      null,
      2
    );
  }

  if (format === 'dsl') {
    return doc.dsl.trim() ? doc.dsl : serializeDsl(doc);
  }

  if (format === 'markdown') {
    const mermaid = exportDiagramBody(doc, 'mermaid');
    return `# ${doc.title}\n\n${doc.notes.trim()}\n\n## Diagram\n\n\`\`\`mermaid\n${mermaid}\n\`\`\`\n`;
  }

  const lines = [doc.type === 'flowchart' ? 'flowchart TD' : 'flowchart LR'];
  for (const node of doc.nodes) {
    if (node.shape === 'diamond') {
      lines.push(`  ${node.id}{"${node.label}"}`);
    } else if (node.shape === 'oval') {
      lines.push(`  ${node.id}(["${node.label}"])`);
    } else {
      lines.push(`  ${node.id}["${node.label}"]`);
    }
  }
  for (const edge of doc.edges) {
    const arrow = edge.style === 'dashed' ? '-.->' : '-->';
    lines.push(
      edge.label
        ? `  ${edge.source} ${arrow}|"${edge.label}"| ${edge.target}`
        : `  ${edge.source} ${arrow} ${edge.target}`
    );
  }
  return lines.join('\n');
}
