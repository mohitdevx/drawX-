import { useRef } from 'react';
import { useReactFlow, type XYPosition } from '@xyflow/react';
import type { Tool } from '../organisms/CanvasToolbar';

interface Props {
  tool: Tool;
  finish: (point: XYPosition, size?: { width: number; height: number }, points?: string) => void;
}

// Draw the preview directly, then commit one edit at the end of the gesture.
export function DrawingLayer({ tool, finish }: Props) {
  const { screenToFlowPosition, getZoom } = useReactFlow();
  const points = useRef<XYPosition[]>([]);
  const line = useRef<SVGPolylineElement>(null);
  const rect = useRef<SVGRectElement>(null);
  const free = tool === 'line' || tool === 'draw';
  return (
    <svg
      className="absolute inset-0 z-[5] size-full touch-none cursor-crosshair"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        points.current = [{ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }];
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const pt = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
        const start = points.current[0];
        if (tool === 'draw') points.current.push(pt);
        else points.current[1] = pt;
        if (free)
          line.current?.setAttribute(
            'points',
            points.current.map((p) => p.x + ',' + p.y).join(' ')
          );
        else if (rect.current) {
          const el = rect.current;
          el.setAttribute('x', String(Math.min(pt.x, start.x)));
          el.setAttribute('y', String(Math.min(pt.y, start.y)));
          el.setAttribute('width', String(Math.abs(pt.x - start.x)));
          el.setAttribute('height', String(Math.abs(pt.y - start.y)));
        }
      }}
      onPointerUp={(e) => {
        const list = points.current;
        if (!list.length) return;
        const xs = list.map((p) => p.x),
          ys = list.map((p) => p.y);
        const x = Math.min(...xs),
          y = Math.min(...ys),
          w = Math.max(1, Math.max(...xs) - x),
          h = Math.max(1, Math.max(...ys) - y);
        const box = e.currentTarget.getBoundingClientRect();
        const at = screenToFlowPosition({ x: x + box.left, y: y + box.top });
        if (!free && (w < 12 || h < 12)) {
          finish(at);
          return;
        }
        if (list.length < 2) return;
        const size = { width: w / getZoom(), height: h / getZoom() };
        const path = free
          ? list
              .map(
                (p) => (((p.x - x) / w) * 100).toFixed(2) + ',' + (((p.y - y) / h) * 100).toFixed(2)
              )
              .join(' ')
          : undefined;
        finish(at, size, path);
      }}
    >
      {free ? (
        <polyline ref={line} stroke="currentColor" strokeWidth="2" fill="none" />
      ) : (
        <rect
          ref={rect}
          className="fill-brand/10 stroke-brand"
          strokeDasharray={tool === 'frame' ? '6 4' : undefined}
          rx={tool === 'oval' ? '50%' : 9}
        />
      )}
    </svg>
  );
}
