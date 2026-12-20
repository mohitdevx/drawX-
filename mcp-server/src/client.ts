import type { DiagramDocument } from '@drawx/shared-types';

const syncServerUrl = process.env.SYNC_SERVER_URL ?? 'http://localhost:3001';

export async function fetchDiagrams(): Promise<DiagramDocument[]> {
  const res = await fetch(`${syncServerUrl}/api/diagrams`);
  if (!res.ok) {
    throw new Error(`Failed to list diagrams: ${res.status}`);
  }
  return (await res.json()) as DiagramDocument[];
}

export async function fetchDiagram(id: string): Promise<DiagramDocument> {
  const res = await fetch(`${syncServerUrl}/api/diagrams/${encodeURIComponent(id)}`);
  if (!res.ok) {
    throw new Error(`Diagram "${id}" not found (${res.status})`);
  }
  return (await res.json()) as DiagramDocument;
}

export async function upsertDiagram(doc: DiagramDocument): Promise<DiagramDocument> {
  const res = await fetch(`${syncServerUrl}/api/diagrams/${encodeURIComponent(doc.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(doc),
  });
  if (!res.ok) {
    throw new Error(`Failed to save diagram "${doc.id}": ${res.status}`);
  }
  return (await res.json()) as DiagramDocument;
}

export async function deleteDiagramById(id: string): Promise<void> {
  const res = await fetch(`${syncServerUrl}/api/diagrams/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(`Failed to delete diagram "${id}": ${res.status}`);
  }
}
