import { Columns2, FileText, PenTool } from 'lucide-react';

export type WorkspaceMode = 'document' | 'both' | 'canvas';
const modes = [
  ['document', 'Document', FileText],
  ['both', 'Both', Columns2],
  ['canvas', 'Canvas', PenTool],
] as const;

export function ModeSwitcher({
  mode,
  onChange,
}: {
  mode: WorkspaceMode;
  onChange: (mode: WorkspaceMode) => void;
}) {
  return (
    <nav
      className="inline-flex shrink-0 gap-0.5 rounded-[10px] bg-soft p-[3px]"
      aria-label="Editor view"
    >
      {modes.map(([id, label, Icon]) => (
        <button
          key={id}
          aria-pressed={mode === id}
          title={label}
          aria-label={label}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 rounded-[7px] px-2.5 py-[7px] text-[13px] font-medium leading-4 xl:px-4 ${mode === id ? 'bg-panel text-ink shadow-sm ring-1 ring-black/5' : 'text-muted hover:text-ink'}`}
        >
          <Icon size={15} className={mode === id ? 'text-brand' : ''} />
          <span className="hidden lg:inline">{label}</span>
        </button>
      ))}
    </nav>
  );
}
