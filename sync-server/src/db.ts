import type { DiagramDocument } from '@drawx/shared-types';

const diagrams = new Map<string, DiagramDocument>();

export function getDiagram(id: string): DiagramDocument | undefined {
  return diagrams.get(id);
}

export function listDiagrams(): DiagramDocument[] {
  return Array.from(diagrams.values());
}

export function saveDiagram(doc: DiagramDocument): DiagramDocument {
  const updated: DiagramDocument = {
    ...doc,
    updatedAt: new Date().toISOString()
  };
  diagrams.set(updated.id, updated);
  return updated;
}
