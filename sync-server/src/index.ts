import Fastify from 'fastify';
import { WebSocketServer } from 'ws';
import { getDiagram, listDiagrams, saveDiagram } from './db.js';
import { broadcastDiagram, registerClient } from './websocket/index.js';

const PORT = Number(process.env.PORT ?? 4000);
const app = Fastify({ logger: true });

app.get('/health', async () => ({ status: 'ok' }));
app.get('/diagrams', async () => listDiagrams());
app.get('/diagrams/:id', async (req, reply) => {
  const { id } = req.params as { id: string };
  const doc = getDiagram(id);
  if (!doc) return reply.code(404).send({ error: 'Diagram not found' });
  return doc;
});
app.put('/diagrams/:id', async (req) => {
  const doc = saveDiagram(req.body as Parameters<typeof saveDiagram>[0]);
  broadcastDiagram(doc);
  return doc;
});

const start = async () => {
  await app.listen({ port: PORT, host: '0.0.0.0' });
  const wss = new WebSocketServer({ server: app.server });
  wss.on('connection', (socket) => registerClient(socket));
};

start().catch((err) => {
  app.log.error(err);
  process.exit(1);
});
