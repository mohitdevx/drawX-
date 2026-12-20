import { Check, Copy, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  ICON_CATALOG,
  type DiagramDocument,
  type DiagramEdge,
  type DiagramNode,
  type DiagramGroup,
} from '@drawx/shared-types';
import { groupKey } from '../../hooks/graph';

const colors = {
  slate: '#8992a3',
  blue: '#3878e6',
  emerald: '#0baf82',
  orange: '#ee8528',
  amber: '#eeba22',
  red: '#ee5a5a',
};

interface Props {
  doc: DiagramDocument;
  ids: string[];
  update: (doc: DiagramDocument, field?: string) => void;
  remove: () => void;
  duplicate: () => void;
  close: () => void;
}

export function InspectorPanel({ doc, ids, update, remove, duplicate, close }: Props) {
  const [expand, setExpand] = useState(false);
  const id = ids[0];
  const node = doc.nodes.find((n) => n.id === id);
  const group = doc.groups.find((g) => groupKey(g.id) === id);
  const edge = doc.edges.find((e) => e.id === id);
  const item = node ?? edge ?? group;
  if (!item) return null;
  const change = (patch: Partial<DiagramNode & DiagramEdge & DiagramGroup>, field?: string) => {
    const next = { ...doc };
    if (node) next.nodes = doc.nodes.map((n) => (n === node ? { ...n, ...patch } : n));
    if (edge) next.edges = doc.edges.map((e) => (e === edge ? { ...e, ...patch } : e));
    if (group) next.groups = doc.groups.map((g) => (g === group ? { ...g, ...patch } : g));
    update(next, field ? field + id : undefined);
  };
  const single = ids.length === 1;
  return (
    <div className="menu absolute bottom-[74px] left-1/2 z-20 w-[min(300px,90%)] -translate-x-1/2">
      <div className="flex items-center gap-1">
        {single ? (
          <>
            <input
              aria-label="Label"
              className="field min-w-0 flex-1 border-0"
              placeholder="Label"
              value={item.label ?? ''}
              onChange={(e) => change({ label: e.target.value }, 'label')}
            />
            <button
              className="control"
              title="Properties"
              aria-label="Properties"
              aria-pressed={expand}
              onClick={() => setExpand(!expand)}
            >
              <SlidersHorizontal size={16} />
            </button>
          </>
        ) : (
          <span className="flex-1 pl-2">{ids.length} selected</span>
        )}
        {node && (
          <button className="control" title="Duplicate" aria-label="Duplicate" onClick={duplicate}>
            <Copy size={16} />
          </button>
        )}
        <button
          className="control hover:text-red-600"
          title="Delete"
          aria-label="Delete"
          onClick={remove}
        >
          <Trash2 size={16} />
        </button>
        <button className="control" aria-label="Deselect" onClick={close}>
          <X size={16} />
        </button>
      </div>
      {single && expand && (
        <div className="max-h-[40vh] space-y-3 overflow-y-auto border-t border-stroke p-2 pt-3">
          {node && (
            <>
              <input
                className="field"
                placeholder="Subtitle"
                aria-label="Subtitle"
                value={node.subtitle ?? ''}
                onChange={(e) => change({ subtitle: e.target.value }, 'subtitle')}
              />
              <select
                className="field"
                aria-label="Icon"
                value={node.icon ?? ''}
                onChange={(e) => change({ icon: e.target.value || undefined })}
              >
                <option value="">No icon</option>
                {ICON_CATALOG.map((icon) => (
                  <option key={icon.id} value={icon.id}>
                    {icon.name}
                  </option>
                ))}
              </select>
              <select
                className="field"
                aria-label="Shape"
                value={node.shape ?? 'box'}
                onChange={(e) => change({ shape: e.target.value as DiagramNode['shape'] })}
              >
                {['box', 'oval', 'diamond', 'cylinder', 'note', 'text', 'code'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {doc.type === 'erd' && (
                <textarea
                  aria-label="Fields"
                  className="field"
                  placeholder="One field per line"
                  value={node.fields?.join('\n') ?? ''}
                  onChange={(e) => change({ fields: e.target.value.split('\n') }, 'fields')}
                />
              )}
            </>
          )}
          {edge ? (
            <>
              <select
                className="field"
                aria-label="Routing"
                value={edge.routing ?? 'elbow'}
                onChange={(e) => change({ routing: e.target.value as DiagramEdge['routing'] })}
              >
                <option value="elbow">Elbow</option>
                <option value="straight">Straight</option>
                <option value="curve">Curved</option>
              </select>
              <label className="mr-4">
                <input
                  type="checkbox"
                  checked={edge.style === 'dashed'}
                  onChange={(e) => change({ style: e.target.checked ? 'dashed' : 'solid' })}
                />{' '}
                Dashed
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!edge.bidirectional}
                  onChange={(e) => change({ bidirectional: e.target.checked })}
                />{' '}
                Both ways
              </label>
            </>
          ) : (
            <div className="flex justify-between">
              {Object.entries(colors).map(([color, bg]) => (
                <button
                  className="flex size-7 items-center justify-center rounded-full text-white"
                  key={color}
                  aria-label={color}
                  style={{ backgroundColor: bg }}
                  onClick={() => change({ color })}
                >
                  {(node ?? group)?.color === color && <Check size={15} />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
