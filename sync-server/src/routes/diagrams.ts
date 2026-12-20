import type { FastifyInstance } from 'fastify';
import { DiagramDocumentSchema } from '@drawx/shared-types/validate';
import { computeAutoLayout, type DiagramDocument } from '@drawx/shared-types';
import { deleteDiagram, getDiagram, listDiagrams, saveDiagram } from '../db.js';

const wsHubUrl = process.env.WS_HUB_URL ?? 'http://localhost:3002';

async function broadcastEvent(
  type: 'diagram:updated' | 'diagram:deleted',
  diagramId: string,
  data?: unknown
): Promise<void> {
  try {
    await fetch(`${wsHubUrl}/broadcast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, diagramId, data }),
    });
  } catch {
    // Non-fatal if WS hub is offline during standalone API use
  }
}

export async function registerDiagramRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/diagrams', async () => {
    return listDiagrams();
  });

  app.get<{ Params: { id: string } }>('/api/diagrams/:id', async (req, reply) => {
    const doc = getDiagram(req.params.id);
    if (!doc) {
      return reply.code(404).send({ error: 'Diagram not found' });
    }
    return doc;
  });

  app.post('/api/diagrams', async (req, reply) => {
    const parsed = DiagramDocumentSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid diagram payload', details: parsed.error.flatten() });
    }
    const saved = saveDiagram(parsed.data as DiagramDocument);
    await broadcastEvent('diagram:updated', saved.id, saved);
    return reply.code(201).send(saved);
  });

  app.put<{ Params: { id: string } }>('/api/diagrams/:id', async (req, reply) => {
    // Browser clients send the revision they edited. Older MCP clients may omit it.
    const base = req.headers['x-drawx-base'];
    if (base) {
      const existing = getDiagram(req.params.id);
      if ((existing?.updatedAt ?? 'new') !== base) {
        return reply.code(409).send({ latest: existing ?? null });
      }
    }
    const rawBody = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const parsed = DiagramDocumentSchema.safeParse({ ...rawBody, id: req.params.id });
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid diagram payload', details: parsed.error.flatten() });
    }
    const saved = saveDiagram(parsed.data as DiagramDocument);
    await broadcastEvent('diagram:updated', saved.id, saved);
    return saved;
  });

  app.post<{ Params: { id: string }; Body: { direction?: 'RIGHT' | 'DOWN' } }>(
    '/api/diagrams/:id/layout',
    async (req, reply) => {
      const existing = getDiagram(req.params.id);
      if (!existing) {
        return reply.code(404).send({ error: 'Diagram not found' });
      }
      const direction = req.body?.direction;
      const laidOut = await computeAutoLayout(existing, direction);
      const saved = saveDiagram(laidOut);
      await broadcastEvent('diagram:updated', saved.id, saved);
      return saved;
    }
  );

  app.delete<{ Params: { id: string } }>('/api/diagrams/:id', async (req, reply) => {
    const deleted = deleteDiagram(req.params.id);
    if (!deleted) {
      return reply.code(404).send({ error: 'Diagram not found' });
    }
    await broadcastEvent('diagram:deleted', req.params.id, { id: req.params.id });
    return { ok: true, id: req.params.id };
  });
}
