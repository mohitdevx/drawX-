import { useState } from 'react';
import { Plus } from 'lucide-react';
import { searchIcons, type IconCategory, type IconEntry } from '@drawx/shared-types';
import { IconGlyph } from '../atoms/IconGlyph';
import { SearchBar } from '../molecules/SearchBar';

interface IconSidebarProps {
  onAddNode: (icon: IconEntry) => void;
}

const CATEGORIES: Array<{ id: 'all' | IconCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'aws', label: 'AWS' },
  { id: 'gcp', label: 'GCP' },
  { id: 'azure', label: 'Azure' },
  { id: 'kubernetes', label: 'K8s' },
  { id: 'database', label: 'DB' },
  { id: 'messaging', label: 'Queue' },
  { id: 'network', label: 'Net' },
  { id: 'generic', label: 'App' },
];

export function IconSidebar({ onAddNode }: IconSidebarProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | IconCategory>('all');

  const filtered = searchIcons(query, category === 'all' ? undefined : category);

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900/90">
      <div className="space-y-2 border-b border-slate-800 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Architecture Icons
          </span>
          <span className="text-[10px] text-slate-500">Click or Drag</span>
        </div>

        <SearchBar value={query} onChange={setQuery} placeholder="Search AWS, K8s, Redis..." />

        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                category === cat.id
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {filtered.map((icon) => (
          <button
            key={icon.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/drawx-icon', JSON.stringify(icon));
              e.dataTransfer.effectAllowed = 'move';
            }}
            onClick={() => onAddNode(icon)}
            className="group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-300 hover:bg-slate-800/90 cursor-grab active:cursor-grabbing"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950">
                <IconGlyph iconId={icon.id} size={15} />
              </div>
              <div className="min-w-0">
                <div className="truncate font-medium text-slate-200">{icon.name}</div>
                <div className="text-[10px] uppercase text-slate-500">{icon.category}</div>
              </div>
            </div>
            <Plus className="h-3.5 w-3.5 shrink-0 text-sky-400 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ))}
      </div>
    </aside>
  );
}
