import { memo, useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type { DiagramNode } from '@drawx/shared-types';
import { IconGlyph } from '../atoms/IconGlyph';

const colors: Record<string, string> = {
  blue: 'border-[#80a8ee] bg-[#edf4ff] dark:bg-[#1d3354] dark:border-blue-500',
  orange: 'border-[#f2ad67] bg-[#fff4e7] dark:bg-[#402e20] dark:border-orange-400',
  green: 'border-[#6bc8a2] bg-[#e8faf4] dark:bg-[#18372e] dark:border-emerald-600',
  emerald: 'border-[#6bc8a2] bg-[#e8faf4] dark:bg-[#18372e] dark:border-emerald-600',
  amber: 'border-amber-400 bg-amber-100 dark:bg-yellow-950',
  red: 'border-red-300 bg-red-50 dark:bg-red-950',
  cyan: 'border-cyan-400 bg-cyan-50 dark:bg-cyan-950',
  indigo: 'border-indigo-400 bg-indigo-50 dark:bg-indigo-950',
  slate: 'border-[#c6cdd9] bg-panel dark:border-slate-500',
};

export interface CardData extends Record<string, unknown> {
  item: DiagramNode;
  lifeline: number;
  rename: (id: string, text: string) => void;
}

export function Name({
  value,
  rename,
  code = false,
}: {
  value: string;
  rename: (text: string) => void;
  code?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <textarea
        defaultValue={value}
        autoFocus
        aria-label="Edit label"
        onFocus={(e) => e.target.select()}
        className="nodrag nowheel h-full w-full min-w-0 resize-none rounded bg-panel px-1 text-sm text-ink outline-2 outline-brand"
        onBlur={(e) => {
          setEditing(false);
          const next = e.currentTarget.value.trim();
          if (next && next !== value) rename(next);
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            e.currentTarget.value = value;
            e.currentTarget.blur();
          }
          if (e.key === 'Enter' && !e.shiftKey && !code) e.currentTarget.blur();
        }}
      />
    );
  return (
    <span
      title={value}
      className="min-w-0 cursor-text overflow-hidden whitespace-pre-wrap wrap-anywhere"
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
    >
      {value}
    </span>
  );
}

export const DeviceNodeCard = memo(function DeviceNodeCard({ id, data, selected }: NodeProps) {
  const { item: n, lifeline, rename } = data as CardData;
  const shape = n.shape ?? 'box';
  const plain = shape === 'text' || shape === 'image' || shape === 'draw' || shape === 'line';
  const color = colors[n.color ?? (shape === 'note' ? 'amber' : 'slate')] ?? colors.slate;
  const diamond = shape === 'diamond';
  const src = String(n.data?.src ?? '');
  const drawing = shape === 'draw' || shape === 'line';
  const label = (
    <Name value={n.label} rename={(value) => rename(id, value)} code={shape === 'code'} />
  );
  return (
    <>
      {lifeline > 0 && (
        <div
          className="pointer-events-none absolute top-full left-1/2 border-l-[1.5px] border-dashed border-muted/70"
          style={{ height: lifeline }}
        />
      )}
      {selected && <NodeResizer minWidth={50} minHeight={30} />}
      <div
        className={`relative flex size-full items-center justify-center gap-2.5 text-[15.5px] leading-tight font-semibold tracking-[-0.025em] ${plain || diamond ? '' : 'border-[1.5px] shadow-[0_2px_3px_#14274b0a] ' + color} ${shape === 'oval' ? 'rounded-[50%]' : shape === 'note' ? 'rounded-sm' : 'rounded-[11px]'} ${n.fields ? 'flex-col gap-0! overflow-hidden' : drawing || shape === 'image' ? '' : 'p-2'}`}
      >
        {diamond && (
          <div
            className={
              'absolute inset-0 -z-10 border-2 shadow-sm [transform:scale(.7)_rotate(45deg)] ' +
              color
            }
          />
        )}
        {shape === 'cylinder' && (
          <div className="absolute inset-x-0 top-0 h-3 rounded-[50%] border-b border-current opacity-50" />
        )}
        {drawing ? (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full overflow-visible"
          >
            <polyline
              fill="none"
              stroke={n.color ?? 'currentColor'}
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={String(n.data?.points ?? '0,0 100,100')}
            />
          </svg>
        ) : shape === 'image' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(src) ? (
          <img className="size-full object-contain" draggable={false} src={src} alt={n.label} />
        ) : shape === 'code' ? (
          <pre className="nowheel size-full overflow-auto p-1 text-xs leading-normal font-normal tracking-normal">
            {label}
          </pre>
        ) : n.fields ? (
          <>
            <div className="flex h-12 w-full shrink-0 items-center gap-2 bg-soft px-3">
              <IconGlyph size={19} iconId={n.icon ?? 'db'} />
              {label}
            </div>
            {n.fields.map((field, i) => (
              <div
                key={field + '-' + i}
                className="flex h-7 w-full items-center justify-between border-t border-stroke px-3 font-mono text-[12px] font-normal"
              >
                <span>{field.split(' ')[0]}</span>
                <span className="text-muted">{field.split(' ').slice(1).join(' ')}</span>
              </div>
            ))}
          </>
        ) : (
          <>
            {n.icon && <IconGlyph iconId={n.icon} size={29} />}
            <div
              className={`flex max-h-full min-w-0 flex-col justify-center gap-1 overflow-hidden ${shape === 'note' ? 'size-full text-sm font-medium' : 'text-center'}`}
            >
              {label}
              {n.subtitle && (
                <span className="truncate text-xs font-normal tracking-normal text-muted">
                  {n.subtitle}
                </span>
              )}
            </div>
          </>
        )}
      </div>
      {Object.values(Position).map((pos) => (
        <Handle key={pos} type="source" position={pos} id={pos} />
      ))}
    </>
  );
});
