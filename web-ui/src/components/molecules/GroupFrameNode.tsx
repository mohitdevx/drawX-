import { memo } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Boxes } from 'lucide-react';
import type { DiagramGroup } from '@drawx/shared-types';
import { IconGlyph } from '../atoms/IconGlyph';
import { Name } from './DeviceNodeCard';

const frames: Record<string, string> = {
  blue: 'border-[#89aeef] bg-[#eaf2ff]/60 text-[#3265b9] dark:bg-blue-900/15 dark:text-blue-300',
  emerald: 'border-emerald-400 bg-emerald-400/5 text-emerald-600',
  orange: 'border-orange-400 bg-orange-400/5 text-orange-500',
  amber: 'border-amber-500 bg-amber-400/10 text-amber-600',
  red: 'border-red-400 bg-red-400/5 text-red-500',
  slate: 'border-muted bg-soft/50 text-muted',
};
export const GroupFrameNode = memo(function GroupFrameNode({ id, data, selected }: NodeProps) {
  const { item, rename } = data as {
    item: DiagramGroup;
    rename: (id: string, value: string) => void;
  };
  return (
    <div
      className={`size-full rounded-2xl border-[1.5px] border-dashed px-4 py-3 ${frames[item.color ?? 'blue'] ?? frames.blue}`}
    >
      {selected && <NodeResizer minWidth={160} minHeight={100} />}
      <div className="flex h-6 items-center gap-2 text-sm font-semibold tracking-[-0.01em]">
        {item.icon ? <IconGlyph iconId={item.icon} size={18} /> : <Boxes size={18} />}
        <Name value={item.label} rename={(value) => rename(id, value)} />
      </div>
    </div>
  );
});
