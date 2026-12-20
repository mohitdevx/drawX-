import type { LucideIcon } from 'lucide-react';

export interface DeviceBadgeProps {
  icon: LucideIcon;
  label: string;
}

export function DeviceBadge({ icon: Icon, label }: DeviceBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2 py-1 text-xs font-medium text-slate-200 border border-slate-700">
      <Icon className="h-3.5 w-3.5 text-sky-400" />
      {label}
    </span>
  );
}
