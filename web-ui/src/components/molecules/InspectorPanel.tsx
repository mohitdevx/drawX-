import { Trash2, X } from 'lucide-react';
import {
  ICON_CATALOG,
  type DiagramEdge,
  type DiagramNode,
  type NodeShape,
} from '@drawx/shared-types';
import { Button } from '../atoms/Button';

interface InspectorPanelProps {
  selectedNode?: DiagramNode;
  selectedEdge?: DiagramEdge;
  onUpdateNode: (node: DiagramNode) => void;
  onDeleteNode: (id: string) => void;
  onUpdateEdge: (edge: DiagramEdge) => void;
  onDeleteEdge: (id: string) => void;
  onClose: () => void;
}

const COLORS = ['blue', 'emerald', 'amber', 'red', 'indigo', 'cyan', 'slate'];
const SHAPES: NodeShape[] = ['box', 'oval', 'diamond', 'cylinder', 'note'];

export function InspectorPanel({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onDeleteNode,
  onUpdateEdge,
  onDeleteEdge,
  onClose,
}: InspectorPanelProps) {
  if (!selectedNode && !selectedEdge) return null;

  return (
    <div className="absolute right-4 top-4 z-30 w-64 rounded-xl border border-slate-700/90 bg-slate-900/95 p-3.5 shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-200">
          {selectedNode ? 'Node Properties' : 'Edge Properties'}
        </span>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-100 cursor-pointer">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {selectedNode && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Label
            </label>
            <input
              value={selectedNode.label}
              onChange={(e) => onUpdateNode({ ...selectedNode, label: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Subtitle / Spec
            </label>
            <input
              value={selectedNode.subtitle ?? ''}
              placeholder="e.g. Node 24 · Port 3001"
              onChange={(e) => onUpdateNode({ ...selectedNode, subtitle: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Icon
            </label>
            <select
              value={selectedNode.icon ?? ''}
              onChange={(e) => onUpdateNode({ ...selectedNode, icon: e.target.value || undefined })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="">Default Box</option>
              {ICON_CATALOG.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Shape
            </label>
            <div className="flex flex-wrap gap-1">
              {SHAPES.map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdateNode({ ...selectedNode, shape: s })}
                  className={`rounded px-2 py-0.5 text-[11px] capitalize cursor-pointer ${
                    (selectedNode.shape ?? 'box') === s
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Accent Color
            </label>
            <div className="flex gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onUpdateNode({ ...selectedNode, color: c })}
                  className={`h-5 w-5 rounded-full border cursor-pointer ${
                    selectedNode.color === c ? 'ring-2 ring-white border-white' : 'border-slate-600'
                  } ${
                    c === 'blue'
                      ? 'bg-sky-500'
                      : c === 'emerald'
                        ? 'bg-emerald-500'
                        : c === 'amber'
                          ? 'bg-amber-500'
                          : c === 'red'
                            ? 'bg-rose-500'
                            : c === 'indigo'
                              ? 'bg-indigo-500'
                              : c === 'cyan'
                                ? 'bg-cyan-500'
                                : 'bg-slate-500'
                  }`}
                  title={c}
                />
              ))}
            </div>
          </div>

          <Button
            variant="danger"
            size="sm"
            className="w-full"
            onClick={() => onDeleteNode(selectedNode.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Node
          </Button>
        </div>
      )}

      {selectedEdge && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Edge Label
            </label>
            <input
              value={selectedEdge.label ?? ''}
              placeholder="e.g. HTTPS / REST"
              onChange={(e) => onUpdateEdge({ ...selectedEdge, label: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Line Style
            </label>
            <div className="flex gap-1.5">
              {(['solid', 'dashed'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => onUpdateEdge({ ...selectedEdge, style: st })}
                  className={`flex-1 rounded py-1 text-xs capitalize cursor-pointer ${
                    (selectedEdge.style ?? 'solid') === st
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="danger"
            size="sm"
            className="w-full"
            onClick={() => onDeleteEdge(selectedEdge.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Connection
          </Button>
        </div>
      )}
    </div>
  );
}
