import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';

const port = Number(process.env.WS_PORT ?? 3002);

interface ClientMeta {
  ws: WebSocket;
  diagramId: string;
}

const clients = new Set<ClientMeta>();
let connectionId = 0;

function broadcastPresence(diagramId: string): void {
  const roomClients = Array.from(clients).filter(
    (c) => c.ws.readyState === WebSocket.OPEN && (c.diagramId === diagramId || c.diagramId === '*')
  );
  const payload = JSON.stringify({
    type: 'presence',
    diagramId,
    count: roomClients.length,
  });
  for (const client of roomClients) {
    client.ws.send(payload);
  }
}

const httpServer = createServer((req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', clients: clients.size }));
    return;
  }

  if (req.url === '/broadcast' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body) as { diagramId?: string; type?: string; data?: unknown };
        const message = JSON.stringify({
          type: payload.type ?? 'diagram:updated',
          diagramId: payload.diagramId,
          data: payload.data,
        });

        let delivered = 0;
        for (const client of clients) {
          if (
            client.ws.readyState === WebSocket.OPEN &&
            (!payload.diagramId ||
              client.diagramId === payload.diagramId ||
              client.diagramId === '*')
          ) {
            client.ws.send(message);
            delivered++;
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, delivered }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const wss = new WebSocketServer({ server: httpServer });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  const diagramId = url.searchParams.get('diagramId') ?? '*';
  const id = ++connectionId;
  let lastCursor = 0;
  const meta: ClientMeta = { ws, diagramId };
  clients.add(meta);

  ws.send(JSON.stringify({ type: 'connected', diagramId }));
  broadcastPresence(diagramId);

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString()) as {
        type?: string;
        diagramId?: string;
        x?: number;
        y?: number;
        author?: string;
      };
      if (
        msg.type === 'cursor' &&
        Number.isFinite(msg.x) &&
        Number.isFinite(msg.y) &&
        Date.now() - lastCursor >= 40
      ) {
        lastCursor = Date.now();
        const payload = JSON.stringify({
          type: 'cursor',
          id,
          x: msg.x,
          y: msg.y,
          author: typeof msg.author === 'string' ? msg.author.slice(0, 32) : 'Guest',
        });
        for (const other of clients) {
          if (
            other !== meta &&
            other.diagramId === meta.diagramId &&
            other.ws.readyState === WebSocket.OPEN &&
            other.ws.bufferedAmount < 8192
          ) {
            other.ws.send(payload);
          }
        }
      }
      if (msg.type === 'subscribe' && msg.diagramId) {
        const prev = meta.diagramId;
        meta.diagramId = msg.diagramId;
        broadcastPresence(prev);
        broadcastPresence(meta.diagramId);
      }
    } catch {
      // Ignore malformed client messages
    }
  });

  ws.on('close', () => {
    clients.delete(meta);
    broadcastPresence(meta.diagramId);
  });
});

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`DrawX WebSocket hub listening on :${port}`);
});
