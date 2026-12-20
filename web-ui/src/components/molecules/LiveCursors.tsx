import { useEffect, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { MousePointer2 } from 'lucide-react';

interface Cursor {
  id: number;
  x: number;
  y: number;
  author: string;
  seen: number;
}
const colors = ['text-teal-600', 'text-orange-600', 'text-blue-600', 'text-pink-600'];

// Keep pointer traffic out of the document state, undo stack and layout calculation.
export function LiveCursors({
  socket,
  canvas,
}: {
  socket: WebSocket;
  canvas: React.RefObject<HTMLDivElement | null>;
}) {
  const { screenToFlowPosition } = useReactFlow();
  const [others, setOthers] = useState<Cursor[]>([]);
  useEffect(() => {
    const el = canvas.current!;
    let last = 0;
    function send(e: PointerEvent) {
      if (
        performance.now() - last < 55 ||
        socket.readyState !== WebSocket.OPEN ||
        socket.bufferedAmount > 8192
      )
        return;
      last = performance.now();
      const point = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      socket.send(
        JSON.stringify({
          type: 'cursor',
          ...point,
          author: localStorage.getItem('drawx-name') || 'Guest',
        })
      );
    }
    function receive(e: MessageEvent) {
      if (typeof e.data !== 'string' || e.data.length > 1024) return;
      const msg = JSON.parse(e.data);
      if (msg.type !== 'cursor') return;
      setOthers((old) => [...old.filter((p) => p.id !== msg.id), { ...msg, seen: Date.now() }]);
    }
    const timer = setInterval(
      () =>
        setOthers((old) =>
          old.some((c) => c.seen < Date.now() - 6000)
            ? old.filter((c) => c.seen > Date.now() - 6000)
            : old
        ),
      1500
    );
    el.addEventListener('pointermove', send);
    socket.addEventListener('message', receive);
    return () => {
      clearInterval(timer);
      el.removeEventListener('pointermove', send);
      socket.removeEventListener('message', receive);
    };
  }, [canvas, screenToFlowPosition, socket]);
  return others.map((c) => (
    <div
      key={c.id}
      className={'pointer-events-none absolute z-40 ' + colors[c.id % colors.length]}
      style={{ left: c.x, top: c.y }}
    >
      <MousePointer2 size={22} fill="currentColor" stroke="white" />
      <span className="ml-4 rounded bg-current px-2 py-1 text-xs shadow-sm">
        <span className="whitespace-nowrap text-white">{c.author}</span>
      </span>
    </div>
  ));
}
