import type { WebSocket } from 'ws';
import type { DiagramDocument } from '@drawx/shared-types';

const clients = new Set<WebSocket>();

export function registerClient(socket: WebSocket): void {
  clients.add(socket);
  socket.on('close', () => {
    clients.delete(socket);
  });
}

export function broadcastDiagram(doc: DiagramDocument): void {
  const payload = JSON.stringify({ type: 'diagram:update', diagram: doc });
  for (const client of clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}
