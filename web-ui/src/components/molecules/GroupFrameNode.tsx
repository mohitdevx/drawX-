import { NodeResizer, type NodeProps } from '@xyflow/react';
import { IconGlyph } from '../atoms/IconGlyph';

export interface GroupFrameData extends Record<string, unknown> {
  label: string;
  color?: string;
  icon?: string;
}

const GROUP_COLOR_MAP: Record<string, string> = {
  blue: 'border-sky-500/40 bg-sky-500/[0.04]',
  emerald: 'border-emerald-500/40 bg-emerald-500/[0.04]',
  amber: 'border-amber-500/40 bg-amber-500/[0.04]',
  red: 'border-rose-500/40 bg-rose-500/[0.04]',
  indigo: 'border-indigo-500/40 bg-indigo-500/[0.04]',
  slate: 'border-slate-500/40 bg-slate-500/[0.05]',
};

export function GroupFrameNode({ data, selected }: NodeProps) {
  const frameData = data as GroupFrameData;
  const colorStyle = GROUP_COLOR_MAP[frameData.color ?? 'blue'] ?? GROUP_COLOR_MAP.blue;

  return (
    <div
      className={`h-full w-full rounded-2xl border-2 border-dashed p-3 transition-colors ${colorStyle} ${
        selected ? 'ring-2 ring-sky-400/60' : ''
      }`}
    >
      <NodeResizer isVisible={selected} minWidth={240} minHeight={160} />
      <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/95 px-2.5 py-1 text-[11px] font-semibold text-slate-200 shadow-sm">
        <IconGlyph iconId={frameData.icon ?? 'net-vpc'} size={13} />
        <span>{frameData.label}</span>
      </div>
    </div>
  );
}
