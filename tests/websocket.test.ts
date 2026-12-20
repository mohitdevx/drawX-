import type { AddressInfo } from 'node:net';
import { afterAll, describe, expect, it } from 'vitest';
import { WebSocket } from '../websocket/node_modules/ws/wrapper.mjs';
import { createWebSocketHub } from '../websocket/src/index.js';

describe('websocket hub cross-room workspace notifications', () => {
  const hub = createWebSocketHub();

  afterAll(async () => {
    await hub.close();
  });

  it('delivers full diagram updates to matching room and workspace:changed to other rooms', async () => {
    await new Promise<void>((resolve) => {
      hub.httpServer.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = hub.httpServer.address() as AddressInfo;
    const baseWs = `ws://127.0.0.1:${port}`;

    const connect = (room: string) =>
      new Promise<{ ws: WebSocket; msgs: Record<string, unknown>[] }>((resolve, reject) => {
        const ws = new WebSocket(`${baseWs}?diagramId=${encodeURIComponent(room)}`);
        const msgs: Record<string, unknown>[] = [];
        ws.on('message', (raw: Buffer) => msgs.push(JSON.parse(raw.toString())));
        ws.once('open', () => resolve({ ws, msgs }));
        ws.once('error', reject);
      });

    const [clientA, clientB, clientWorkspace] = await Promise.all([
      connect('diag-a'),
      connect('diag-b'),
      connect('__workspace__'),
    ]);

    await new Promise((r) => setTimeout(r, 30));

    const res = await fetch(`http://127.0.0.1:${port}/broadcast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'diagram:updated',
        diagramId: 'diag-a',
        data: { id: 'diag-a', title: 'Auth Flow' },
      }),
    });
    expect(res.ok).toBe(true);

    await new Promise((r) => setTimeout(r, 30));

    expect(clientA.msgs.some((m) => m.type === 'diagram:updated' && m.diagramId === 'diag-a')).toBe(
      true
    );
    expect(
      clientB.msgs.some(
        (m) => m.type === 'workspace:changed' && m.event === 'diagram:updated' && m.diagramId === 'diag-a'
      )
    ).toBe(true);
    expect(
      clientWorkspace.msgs.some(
        (m) => m.type === 'workspace:changed' && m.event === 'diagram:updated' && m.diagramId === 'diag-a'
      )
    ).toBe(true);
    expect(clientWorkspace.msgs.some((m) => m.type === 'presence')).toBe(false);

    clientA.ws.close();
    clientB.ws.close();
    clientWorkspace.ws.close();
  });
});
