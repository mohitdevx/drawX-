import Fastify from 'fastify';
import { seedDefaultDiagramIfEmpty } from './db.js';
import { registerDiagramRoutes } from './routes/diagrams.js';

const app = Fastify({ logger: true, bodyLimit: 8 * 1024 * 1024 });

app.addHook('onSend', async (_req, reply, payload) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  reply.header('Access-Control-Allow-Headers', 'Content-Type, X-DrawX-Base');
  return payload;
});

app.options('*', async (_req, reply) => {
  return reply.code(204).send();
});

app.get('/health', async () => {
  return { status: 'ok', service: 'sync-server' };
});

await seedDefaultDiagramIfEmpty();
await registerDiagramRoutes(app);

const port = Number(process.env.SYNC_PORT ?? 3001);
const host = process.env.SYNC_HOST ?? '0.0.0.0';

await app.listen({ port, host });
