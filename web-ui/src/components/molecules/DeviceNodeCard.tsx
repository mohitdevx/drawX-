import { useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { IconGlyph } from '../atoms/IconGlyph';
import type { NodeShape } from '@drawx/shared-types';

export interface DeviceNodeData extends Record<string, unknown> {
  label: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  shape?: NodeShape;
  onLabelChange?: (id: string, nextLabel: string) => void;
}

const ACCENT_MAP: Record<string, string> = {
  blue: 'border-sky-500/60 shadow-sky-500/10',
  orange: 'border-amber-500/60 shadow-amber-500/10',
  amber: 'border-amber-500/60 shadow-amber-500/10',
  emerald: 'border-emerald-500/60 shadow-emerald-500/10',
  green: 'border-emerald-500/60 shadow-emerald-500/10',
  red: 'border-rose-500/60 shadow-rose-500/10',
  indigo: 'border-indigo-500/60 shadow-indigo-500/10',
  cyan: 'border-cyan-500/60 shadow-cyan-500/10',
  slate: 'border-slate-500/60 shadow-slate-500/10',
};

export function DeviceNodeCard({ id, data, selected }: NodeProps) {
  const nodeData = data as DeviceNodeData;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(nodeData.label);

  const shape = nodeData.shape ?? 'box';
  const accent = ACCENT_MAP[nodeData.color ?? ''] ?? 'border-slate-700 shadow-black/40';
  const isNote = shape === 'note';
  const isOval = shape === 'oval';
  const isDiamond = shape === 'diamond';

  const commit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== nodeData.label) {
      nodeData.onLabelChange?.(id, trimmed);
    } else {
      setDraft(nodeData.label);
    }
  };

  const containerStyle = isNote
    ? 'rounded-lg border-amber-400/50 bg-amber-950/70 text-amber-100'
    : isOval
      ? `rounded-full ${accent} bg-slate-900/95 text-slate-100`
      : isDiamond
        ? `rounded-xl rotate-0 border-amber-500/70 bg-slate-900/95 text-slate-100 ring-1 ring-amber-500/20`
        : `rounded-xl ${accent} bg-slate-900/95 text-slate-100`;

  return (
    <div
      onDoubleClick={() => {
        setDraft(nodeData.label);
        setEditing(true);
      }}
      className={`group relative min-w-[175px] max-w-[240px] border px-3.5 py-2.5 shadow-lg transition-all ${containerStyle} ${
        selected ? 'ring-2 ring-sky-400 border-sky-400' : 'hover:border-slate-500'
      }`}
    >
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="target" position={Position.Top} id="top" />

      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-950/90">
          <IconGlyph iconId={nodeData.icon} size={18} />
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commit();
                if (e.key === 'Escape') {
                  setDraft(nodeData.label);
                  setEditing(false);
                }
              }}
              className="w-full rounded bg-slate-950 px-1.5 py-0.5 text-xs font-semibold text-slate-100 outline-none ring-1 ring-sky-400"
            />
          ) : (
            <div className="truncate text-xs font-semibold leading-snug">{nodeData.label}</div>
          )}
          {nodeData.subtitle && (
            <div className="truncate text-[10px] text-slate-400">{nodeData.subtitle}</div>
          )}
          {!nodeData.subtitle && nodeData.icon && (
            <div className="truncate font-mono text-[10px] text-slate-500">{nodeData.icon}</div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </div>
  );
}
