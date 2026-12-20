import { Columns2, FileText, LayoutGrid } from 'lucide-react';

export type WorkspaceMode = 'document' | 'both' | 'canvas';

interface ModeSwitcherProps {
  mode: WorkspaceMode;
  onChange: (mode: WorkspaceMode) => void;
}

const MODES: Array<{ id: WorkspaceMode; label: string; icon: typeof LayoutGrid }> = [
  { id: 'document', label: 'Document', icon: FileText },
  { id: 'both', label: 'Both', icon: Columns2 },
  { id: 'canvas', label: 'Canvas', icon: LayoutGrid },
];

export function ModeSwitcher({ mode, onChange }: ModeSwitcherProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-slate-950 p-0.5">
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              active
                ? 'bg-sky-500 text-slate-950 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
