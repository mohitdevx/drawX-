import { useState } from 'react';
import {
  FolderOpen,
  Layers,
  Moon,
  Redo2,
  Sparkles,
  Sun,
  Undo2,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { DiagramType } from '@drawx/shared-types';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { ExportMenu, type ExportChoice } from '../molecules/ExportMenu';
import { ModeSwitcher, type WorkspaceMode } from '../molecules/ModeSwitcher';

interface TopNavProps {
  title: string;
  diagramType: DiagramType;
  mode: WorkspaceMode;
  connected: boolean;
  presenceCount: number;
  darkMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onToggleFiles: () => void;
  onTitleChange: (title: string) => void;
  onTypeChange: (type: DiagramType) => void;
  onModeChange: (mode: WorkspaceMode) => void;
  onUndo: () => void;
  onRedo: () => void;
  onAutoLayout: () => void;
  onToggleTheme: () => void;
  onExport: (choice: ExportChoice) => void;
}

export function TopNav({
  title,
  diagramType,
  mode,
  connected,
  presenceCount,
  darkMode,
  canUndo,
  canRedo,
  onToggleFiles,
  onTitleChange,
  onTypeChange,
  onModeChange,
  onUndo,
  onRedo,
  onAutoLayout,
  onToggleTheme,
  onExport,
}: TopNavProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== title) {
      onTitleChange(trimmed);
    }
  };

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-3">
      {/* Left: Brand, File Explorer, Editable Doc Title, Diagram Type */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onToggleFiles} title="Workspace Files">
          <FolderOpen className="h-4 w-4 text-sky-400" />
        </Button>

        <div className="flex items-center gap-1.5 pr-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-sky-500 text-slate-950">
            <Layers className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-100">DrawX</span>
        </div>

        <span className="text-slate-700">/</span>

        {editingTitle ? (
          <input
            autoFocus
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') setEditingTitle(false);
            }}
            className="w-48 rounded border border-sky-500 bg-slate-950 px-2 py-0.5 text-xs font-medium text-slate-100 outline-none"
          />
        ) : (
          <button
            onClick={() => {
              setDraftTitle(title);
              setEditingTitle(true);
            }}
            className="max-w-[200px] truncate rounded px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            title="Click to rename file"
          >
            {title}
          </button>
        )}

        <select
          value={diagramType}
          onChange={(e) => onTypeChange(e.target.value as DiagramType)}
          className="rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] font-medium capitalize text-slate-300 focus:border-sky-500 focus:outline-none cursor-pointer"
        >
          <option value="architecture">Architecture</option>
          <option value="flowchart">Flowchart</option>
          <option value="sequence">Sequence</option>
          <option value="erd">ERD</option>
        </select>
      </div>

      {/* Center: Eraser.io Document | Both | Canvas switcher */}
      <ModeSwitcher mode={mode} onChange={onModeChange} />

      {/* Right: Undo/Redo, Auto-Layout, Theme, Live Sync, Export */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 border-r border-slate-800 pr-2">
          <Button variant="ghost" size="sm" onClick={onUndo} disabled={!canUndo} title="Undo">
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onRedo} disabled={!canRedo} title="Redo">
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button variant="secondary" size="sm" onClick={onAutoLayout} title="Auto Layout (ELK)">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          <span>Auto Layout</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={onToggleTheme} title="Toggle Canvas Theme">
          {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </Button>

        <Badge tone={connected ? 'success' : 'neutral'}>
          {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          <span>{connected ? 'Live' : 'Local'}</span>
          {connected && (
            <span className="inline-flex items-center gap-0.5 border-l border-emerald-500/30 pl-1.5">
              <Users className="h-2.5 w-2.5" />
              {presenceCount}
            </span>
          )}
        </Badge>

        <ExportMenu onExport={onExport} />
      </div>
    </header>
  );
}
