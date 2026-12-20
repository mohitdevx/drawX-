import { useState } from 'react';
import { useReactFlow, useStore } from '@xyflow/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Circle,
  CircleHelp,
  CodeXml,
  Frame,
  Hand,
  Maximize,
  MessageSquare,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
  Slash,
  Square,
  StickyNote,
  Sparkles,
  Type,
  Workflow,
} from 'lucide-react';
import { useDismiss } from '../atoms/Popup';

const tools = [
  ['select', MousePointer2, 'Select', 'V'],
  ['hand', Hand, 'Pan', 'H'],
  ['box', Square, 'Rectangle', 'R'],
  ['oval', Circle, 'Ellipse', 'O'],
  ['connect', ArrowUpRight, 'Connector', 'A'],
  ['line', Slash, 'Line', 'L'],
  ['draw', Pencil, 'Pencil', 'D'],
  ['text', Type, 'Text', 'T'],
  ['note', StickyNote, 'Sticky note', 'N'],
  ['frame', Frame, 'Figure', 'F'],
  ['comment', MessageSquare, 'Comment', 'C'],
] as const;
export type Tool = (typeof tools)[number][0] | 'diamond' | 'cylinder' | 'code';
export const shortcut = (key: string) => tools.find((t) => t[3] === key.toUpperCase())?.[0];

interface Props {
  tool: Tool;
  setTool: (tool: Tool) => void;
  insert: boolean;
  toggleInsert: () => void;
  fit: () => void;
  explain: () => void;
  arrange: (direction: 'RIGHT' | 'DOWN') => void;
  showCode: () => void;
  generate: () => void;
  busy: boolean;
}

export function CanvasToolbar({
  tool,
  setTool,
  insert,
  toggleInsert,
  fit,
  explain,
  arrange,
  showCode,
  generate,
  busy,
}: Props) {
  const { zoomIn, zoomOut, zoomTo } = useReactFlow();
  const zoom = useStore((s) => Math.round(s.transform[2] * 100));
  const [layout, setLayout] = useState(false);
  const ref = useDismiss(() => setLayout(false));
  return (
    <>
      <div className="absolute top-4 left-4 z-20 flex max-h-[calc(100%-92px)] flex-col gap-2 max-sm:top-2 max-sm:left-2">
        <button
          aria-label="Insert"
          title="Insert (/)"
          aria-pressed={insert}
          onClick={toggleInsert}
          className="floating control size-11 rounded-[10px] text-ink"
        >
          <Plus size={21} />
        </button>
        <div
          role="toolbar"
          aria-label="Drawing tools"
          className="floating flex min-h-0 flex-col items-center gap-0.5 overflow-auto p-1"
        >
          {tools.map(([id, Icon, name, key]) => (
            <div key={id} className="shrink-0">
              {(id === 'box' || id === 'frame') && <div className="mx-1 my-1 h-px bg-stroke" />}
              <button
                className="control size-[35px] max-[850px]:size-8"
                onClick={() => setTool(tool === id ? 'select' : id)}
                aria-label={name}
                title={name + ' (' + key + ')'}
                aria-pressed={tool === id}
              >
                <Icon size={18} fill={id === 'select' && tool === id ? 'currentColor' : 'none'} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute top-4 right-4 z-10 flex gap-2 max-sm:top-2 max-sm:right-2">
        <button
          className="floating control rounded-lg px-3"
          aria-label="Generate a diagram"
          title="Generate a diagram with local AI"
          onClick={generate}
        >
          <Sparkles className="text-brand" size={16} />
          <span className="hidden xl:block">Generate</span>
        </button>
        <button
          className="floating control rounded-lg px-3"
          onClick={showCode}
          title="Edit diagram code"
          aria-label="Edit diagram code"
        >
          <CodeXml size={16} />
          <span className="hidden lg:block">Code</span>
        </button>
        <div ref={ref} className="relative">
          <button
            className="floating control rounded-lg px-3"
            title="Auto layout"
            aria-label="Auto layout"
            aria-expanded={layout}
            onClick={() => setLayout(!layout)}
            disabled={busy}
          >
            <Workflow size={16} />
            <span className="hidden lg:block">{busy ? 'Arranging…' : 'Auto layout'}</span>
            <ChevronDown size={13} />
          </button>
          {layout && (
            <div className="menu absolute top-11 right-0 w-44">
              <button
                className="row"
                onClick={() => {
                  setLayout(false);
                  arrange('DOWN');
                }}
              >
                <ArrowDown size={16} />
                Top to bottom
              </button>
              <button
                className="row"
                onClick={() => {
                  setLayout(false);
                  arrange('RIGHT');
                }}
              >
                <ArrowRight size={16} />
                Left to right
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="floating absolute bottom-4 left-4 z-10 flex items-center rounded-[10px] p-1 max-sm:bottom-2 max-sm:left-2">
        <button
          className="control"
          title="Zoom out"
          aria-label="Zoom out"
          onClick={() => void zoomOut()}
        >
          <Minus size={16} />
        </button>
        <button
          className="control w-14 tabular-nums"
          aria-label="Reset zoom"
          title="Reset zoom"
          onClick={() => void zoomTo(1)}
        >
          {zoom}%
        </button>
        <button
          className="control"
          title="Zoom in"
          aria-label="Zoom in"
          onClick={() => void zoomIn()}
        >
          <Plus size={16} />
        </button>
        <span className="divider" />
        <button className="control" title="Fit canvas (1)" aria-label="Fit canvas" onClick={fit}>
          <Maximize size={16} />
        </button>
      </div>
      <button
        className="floating control absolute right-4 bottom-[22px] z-10 rounded-full max-sm:right-2"
        title="Keyboard shortcuts (?)"
        aria-label="Keyboard shortcuts"
        onClick={explain}
      >
        <CircleHelp size={18} />
      </button>
    </>
  );
}
