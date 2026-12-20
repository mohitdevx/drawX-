import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { createDocumentFromTemplate } from '@drawx/shared-types';

const tempDir = mkdtempSync(join(tmpdir(), 'drawx-db-test-'));
process.env.DATABASE_PATH = join(tempDir, 'test.db');

describe('sync-server SQLite persistence', () => {
  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('saves, lists, retrieves, and deletes diagrams in SQLite', async () => {
    const { saveDiagram, getDiagram, listDiagrams, deleteDiagram } = await import(
      '../sync-server/src/db.js'
    );

    const doc = createDocumentFromTemplate('sqlite-test-1', 'auth-sequence');
    const saved = saveDiagram(doc);
    expect(saved.id).toBe('sqlite-test-1');

    const fetched = getDiagram('sqlite-test-1');
    expect(fetched?.title).toBe(doc.title);

    const all = listDiagrams();
    expect(all.some((d) => d.id === 'sqlite-test-1')).toBe(true);

    expect(deleteDiagram('sqlite-test-1')).toBe(true);
    expect(getDiagram('sqlite-test-1')).toBeUndefined();
  });
});
