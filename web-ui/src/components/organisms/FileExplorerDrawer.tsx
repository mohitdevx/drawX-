import { FileCode2, Plus, Trash2, X } from 'lucide-react';
import { DIAGRAM_TEMPLATES, type DiagramDocument } from '@drawx/shared-types';
import { Button } from '../atoms/Button';

interface FileExplorerDrawerProps {
  open: boolean;
  diagrams: DiagramDocument[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreateFromTemplate: (templateId: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function FileExplorerDrawer({
  open,
  diagrams,
  activeId,
  onSelect,
  onCreateFromTemplate,
  onDelete,
  onClose,
}: FileExplorerDrawerProps) {
  if (!open) return null;

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-900/95">
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Workspace Files
        </span>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-100 cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400">Saved Diagrams</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCreateFromTemplate('cloud-microservices')}
            >
              <Plus className="h-3 w-3" />
              New
            </Button>
          </div>
          <div className="space-y-1">
            {diagrams.length === 0 && (
              <p className="px-2 py-1.5 text-xs text-slate-500">
                Active local document (start sync-server to list SQLite files)
              </p>
            )}
            {diagrams.map((d) => (
              <div
                key={d.id}
                className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  d.id === activeId
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <button
                  onClick={() => onSelect(d.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{d.title}</div>
                    <div className="text-[10px] capitalize text-slate-500">
                      {d.type} · {d.nodes.length} nodes
                    </div>
                  </div>
                </button>
                {diagrams.length > 1 && (
                  <button
                    onClick={() => onDelete(d.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 cursor-pointer"
                    title="Delete file"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-800 pt-3">
          <div className="mb-2 text-[11px] font-medium text-slate-400">Starter Templates</div>
          <div className="space-y-1.5">
            {DIAGRAM_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => onCreateFromTemplate(tpl.id)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-left hover:border-sky-500/40 hover:bg-slate-800/70 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-200">{tpl.title}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] uppercase text-sky-400">
                    {tpl.type}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{tpl.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
