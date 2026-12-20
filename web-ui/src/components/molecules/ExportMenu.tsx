import { useState } from 'react';
import { ChevronDown, Code2, Download, FileCode, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '../atoms/Button';

export type ExportChoice = 'png' | 'svg' | 'mermaid' | 'dsl' | 'markdown' | 'json';

interface ExportMenuProps {
  onExport: (choice: ExportChoice) => void;
}

const ITEMS: Array<{ id: ExportChoice; label: string; ext: string; icon: typeof ImageIcon }> = [
  { id: 'png', label: 'Export PNG Image', ext: '.png', icon: ImageIcon },
  { id: 'svg', label: 'Export SVG Vector', ext: '.svg', icon: ImageIcon },
  { id: 'mermaid', label: 'Mermaid Flowchart', ext: '.mmd', icon: Code2 },
  { id: 'dsl', label: 'Diagram-as-Code DSL', ext: '.eraser', icon: FileCode },
  { id: 'markdown', label: 'Markdown Spec + Diagram', ext: '.md', icon: FileText },
  { id: 'json', label: 'Canonical JSON', ext: '.json', icon: FileCode },
];

export function ExportMenu({ onExport }: ExportMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button variant="primary" size="sm" onClick={() => setOpen((o) => !o)}>
        <Download className="h-3.5 w-3.5" />
        <span>Export</span>
        <ChevronDown className="h-3 w-3 opacity-80" />
      </Button>

      {open && (
        <div
          onMouseLeave={() => setOpen(false)}
          className="absolute right-0 top-9 z-50 w-56 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl"
        >
          {ITEMS.map(({ id, label, ext, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setOpen(false);
                onExport(id);
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5 text-sky-400" />
                {label}
              </span>
              <span className="font-mono text-[10px] text-slate-500">{ext}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
