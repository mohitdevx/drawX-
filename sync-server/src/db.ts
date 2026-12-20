import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import {
  computeAutoLayout,
  createDocumentFromTemplate,
  parseDsl,
  type DiagramDocument,
} from '@drawx/shared-types';

const dbPath = process.env.DATABASE_PATH ?? './data/drawx.db';
mkdirSync(dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS diagrams (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

interface DiagramRow {
  data: string;
}

export function getDiagram(id: string): DiagramDocument | undefined {
  const row = db
    .prepare('SELECT data FROM diagrams WHERE id = ?')
    .get(id) as DiagramRow | undefined;

  if (!row) {
    return undefined;
  }

  return JSON.parse(row.data) as DiagramDocument;
}

export function listDiagrams(): DiagramDocument[] {
  const rows = db
    .prepare('SELECT data FROM diagrams ORDER BY updated_at DESC')
    .all() as DiagramRow[];

  return rows.map((row) => JSON.parse(row.data) as DiagramDocument);
}

export function saveDiagram(doc: DiagramDocument): DiagramDocument {
  const updated: DiagramDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `
    INSERT INTO diagrams (id, title, data, updated_at)
    VALUES (@id, @title, @data, @updatedAt)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      data = excluded.data,
      updated_at = excluded.updated_at
  `
  ).run({
    id: updated.id,
    title: updated.title,
    data: JSON.stringify(updated),
    updatedAt: updated.updatedAt,
  });

  return updated;
}

export function deleteDiagram(id: string): boolean {
  const res = db.prepare('DELETE FROM diagrams WHERE id = ?').run(id);
  return res.changes > 0;
}

export async function seedDefaultDiagramIfEmpty(): Promise<void> {
  const existing = listDiagrams();
  if (existing.length > 0) return;

  const base = createDocumentFromTemplate('default', 'cloud-microservices');
  const parsed = parseDsl(base.dsl);
  const laidOut = await computeAutoLayout({
    ...base,
    nodes: parsed.nodes,
    edges: parsed.edges,
    groups: parsed.groups,
  });
  saveDiagram(laidOut);
}
