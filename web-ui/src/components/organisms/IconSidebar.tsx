import { useState } from 'react';
import {
  ArrowUpRight,
  Braces,
  Circle,
  CodeXml,
  Cylinder,
  Diamond,
  Frame,
  ImagePlus,
  Square,
  StickyNote,
  Type,
  X,
} from 'lucide-react';
import { searchIcons, type IconCategory, type IconEntry } from '@drawx/shared-types';
import { IconGlyph } from '../atoms/IconGlyph';
import { SearchBar } from '../molecules/SearchBar';
import type { Tool } from './CanvasToolbar';

const inserts = [
  ['frame', 'Figure', Frame],
  ['dsl', 'Diagram code', CodeXml],
  ['box', 'Rectangle', Square],
  ['oval', 'Ellipse', Circle],
  ['diamond', 'Diamond', Diamond],
  ['cylinder', 'Cylinder', Cylinder],
  ['text', 'Text', Type],
  ['note', 'Sticky note', StickyNote],
  ['code', 'Code block', Braces],
  ['image', 'Image', ImagePlus],
  ['connect', 'Connector', ArrowUpRight],
] as const;
interface Props {
  choose: (tool: Tool | 'dsl' | 'image') => void;
  addIcon: (icon: IconEntry) => void;
  close: () => void;
}
export function IconSidebar({ choose, addIcon, close }: Props) {
  const [query, search] = useState('');
  const [category, filter] = useState<IconCategory>();
  const icons = searchIcons(query, category);
  return (
    <aside className="menu absolute top-4 left-[72px] z-30 flex max-h-[calc(100%-40px)] w-[min(316px,calc(100%-82px))] flex-col p-3">
      <div className="mb-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <SearchBar placeholder="Search tools and icons" value={query} onChange={search} />
        </div>
        <button className="control" onClick={close} aria-label="Close insert">
          <X size={16} />
        </button>
      </div>
      <div className="min-h-0 overflow-auto">
        <div className="grid grid-cols-2 gap-0.5">
          {inserts
            .filter(([, label]) => label.toLowerCase().includes(query.toLowerCase()))
            .map(([id, label, Icon]) => (
              <button key={id} className="row px-1.5 text-xs" onClick={() => choose(id)}>
                <Icon size={16} />
                {label}
              </button>
            ))}
        </div>
        <div className="my-2 flex items-center justify-between border-t border-stroke pt-3">
          <h3 className="text-sm font-semibold">Icons</h3>
          <select
            aria-label="Icon category"
            className="rounded-md bg-soft p-1 text-xs capitalize"
            value={category ?? ''}
            onChange={(e) => filter((e.target.value || undefined) as IconCategory | undefined)}
          >
            <option value="">All categories</option>
            {[
              'aws',
              'gcp',
              'azure',
              'kubernetes',
              'database',
              'messaging',
              'network',
              'generic',
            ].map((cat) => (
              <option key={cat} value={cat}>
                {cat.length < 4 ? cat.toUpperCase() : cat}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {icons.map((icon) => (
            <button
              key={icon.id}
              draggable
              aria-label={icon.name}
              title={icon.name}
              className="flex cursor-grab flex-col items-center gap-2 rounded-lg px-1 py-2 text-[11px] hover:bg-soft"
              onDragStart={(e) => {
                e.dataTransfer.setData('application/drawx-icon', icon.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => addIcon(icon)}
            >
              <IconGlyph iconId={icon.id} size={26} />
              <span className="w-full truncate">{icon.name}</span>
            </button>
          ))}
        </div>
        {!icons.length && <p className="p-2 text-muted">No matching icons</p>}
      </div>
    </aside>
  );
}
