import type { DiagramDocument } from '@drawx/shared-types';

const SYNC_URL = process.env.DRAWX_SYNC_URL ?? 'http://localhost:4000';

export async function fetchDiagram(id: string): Promise<DiagramDocument | null> {
  const res = await fetch(`${SYNC_URL}/diagrams/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Sync server error: ${res.status}`);
  return (await res.json()) as DiagramDocument;
}

export async function upsertDiagram(doc: DiagramDocument): Promise<DiagramDocument> {
  const res = await fetch(`${SYNC_URL}/diagrams/${encodeURIComponent(doc.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(doc)
  });
  if (!res.ok) throw new Error(`Sync server error: ${res.status}`);
  return (await res.json()) as DiagramDocument;
}
