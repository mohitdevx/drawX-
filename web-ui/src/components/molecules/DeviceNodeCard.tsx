import { Server, Database, Smartphone, Monitor, Network, type LucideIcon } from 'lucide-react';
import { DeviceBadge } from '../atoms/DeviceBadge';

export type DeviceKind = 'server' | 'database' | 'mobile' | 'desktop' | 'network';

const DEVICE_ICONS: Record<DeviceKind, LucideIcon> = {
  server: Server,
  database: Database,
  mobile: Smartphone,
  desktop: Monitor,
  network: Network
};

export interface DeviceNodeCardProps {
  kind: DeviceKind;
  title: string;
  subtitle?: string;
}

export function DeviceNodeCard({ kind, title, subtitle }: DeviceNodeCardProps) {
  const Icon = DEVICE_ICONS[kind];
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-slate-700 bg-slate-900/95 p-3 shadow-lg">
      <DeviceBadge icon={Icon} label={title} />
      {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
    </div>
  );
}
