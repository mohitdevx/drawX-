import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Cloud,
  CloudUpload,
  Copy,
  Ellipsis,
  Files,
  FolderOpen,
  HardDrive,
  History,
  Keyboard,
  Link2,
  MessageSquare,
  Moon,
  Pencil,
  Redo2,
  Sun,
  Undo2,
  Users,
} from 'lucide-react';
import type { useDiagramSync } from '../../hooks/useDiagramSync';
import { Button } from '../atoms/Button';
import { Popup, useDismiss } from '../atoms/Popup';
import { ExportMenu, type ExportChoice } from '../molecules/ExportMenu';
import { ModeSwitcher, type WorkspaceMode } from '../molecules/ModeSwitcher';

export type Overlay = 'files' | 'history' | 'comments' | 'help' | 'share' | 'generate' | null;

interface Props {
  sync: ReturnType<typeof useDiagramSync>;
  mode: WorkspaceMode;
  dark: boolean;
  overlay: Overlay;
  open: (panel: Overlay) => void;
  changeMode: (mode: WorkspaceMode) => void;
  toggleTheme: () => void;
  onExport: (choice: ExportChoice) => void;
}

export function TopNav({
  sync,
  mode,
  dark,
  overlay,
  open,
  changeMode,
  toggleTheme,
  onExport,
}: Props) {
  const {
    doc,
    connected,
    online,
    pending,
    presenceCount,
    canUndo,
    canRedo,
    undo,
    redo,
    commitChange,
  } = sync;
  const [renaming, rename] = useState(false);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useDismiss(() => setMenu(false));
  const shareUrl = new URL(location.href);
  shareUrl.searchParams.set('file', doc.id);
  const status = pending
    ? 'Saving changes'
    : connected
      ? 'Saved · Live sync'
      : online
        ? 'Saved to server'
        : 'Saved on this device';
  const Status = pending ? CloudUpload : online ? Cloud : HardDrive;
  const openComments = doc.comments?.filter((c) => !c.resolved).length;
  const actions = [
    [FolderOpen, 'Workspace files', () => open('files')],
    [Pencil, 'Rename file', () => rename(true)],
    [
      Files,
      'Duplicate file',
      () => void sync.createDiagram({ ...doc, title: doc.title + ' copy' }),
    ],
    [History, 'Version history', () => open('history')],
    [MessageSquare, 'Comments', () => open('comments')],
    [dark ? Sun : Moon, dark ? 'Light mode' : 'Dark mode', toggleTheme],
    [Keyboard, 'Keyboard shortcuts', () => open('help')],
  ] as const;
  return (
    <header className="relative z-50 grid h-[62px] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-stroke bg-panel px-4 max-sm:h-14 max-sm:px-2 max-[520px]:flex max-[520px]:justify-between">
      <div className="flex min-w-0 items-center gap-1">
        <button
          title="Workspace files"
          aria-label="Workspace files"
          onClick={() => open('files')}
          className="flex shrink-0 items-center gap-1.5 rounded-lg py-1 pr-1 text-[19px] font-bold tracking-[-0.055em] hover:bg-soft"
        >
          <img src="/drawx.svg" alt="" className="size-8" />
          <span className="hidden xl:inline">DrawX</span>
        </button>
        <span className="mx-2 hidden text-xl font-light text-muted/40 md:block">/</span>
        {renaming ? (
          <input
            key={doc.id}
            aria-label="File name"
            className="field max-w-60 min-w-0 max-sm:absolute max-sm:top-14 max-sm:left-2"
            autoFocus
            defaultValue={doc.title}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') {
                e.currentTarget.value = doc.title;
                e.currentTarget.blur();
              }
            }}
            onBlur={(e) => {
              const title = e.target.value.trim();
              if (title && title !== doc.title) commitChange({ ...doc, title });
              rename(false);
            }}
          />
        ) : (
          <button
            onClick={() => rename(true)}
            className="hidden truncate rounded-md py-1.5 pr-1 text-[14px] font-semibold tracking-[-0.015em] hover:bg-soft sm:block"
            title="Rename file"
          >
            {doc.title}
          </button>
        )}
        <div ref={ref} className="relative shrink-0">
          <button
            aria-label="File menu"
            title="File menu"
            aria-expanded={menu}
            className="control px-1.5"
            onClick={() => setMenu(!menu)}
          >
            <ChevronDown className="max-sm:hidden" size={15} />
            <Ellipsis className="sm:hidden" size={18} />
          </button>
          {menu && (
            <div className="menu absolute top-10 left-0 w-52 sm:left-0 lg:-translate-x-1/3">
              <p className="hint truncate border-b border-stroke px-2 py-2">{doc.title}</p>
              {actions.map(([Icon, name, action]) => (
                <button
                  className="row"
                  key={name}
                  onClick={() => {
                    setMenu(false);
                    action();
                  }}
                >
                  <Icon size={16} />
                  {name}
                </button>
              ))}
              <div className="flex border-t border-stroke pt-1 md:hidden">
                <button className="row" disabled={!canUndo} onClick={undo}>
                  <Undo2 size={16} />
                  Undo
                </button>
                <button className="row" disabled={!canRedo} onClick={redo}>
                  <Redo2 size={16} />
                  Redo
                </button>
              </div>
            </div>
          )}
        </div>
        <span
          title={status}
          aria-label={status}
          className="hidden shrink-0 items-center gap-1 text-xs text-muted lg:flex"
        >
          <Status size={17} />
          {connected && presenceCount > 1 && (
            <>
              <Users size={14} />
              {presenceCount}
            </>
          )}
        </span>
      </div>
      <ModeSwitcher mode={mode} onChange={changeMode} />
      <div className="flex shrink-0 items-center justify-end gap-2 max-sm:gap-1">
        <div className="hidden items-center md:flex">
          <button
            aria-label="Undo"
            className="control"
            disabled={!canUndo}
            onClick={undo}
            title="Undo (Ctrl Z)"
          >
            <Undo2 size={17} />
          </button>
          <button
            aria-label="Redo"
            className="control"
            disabled={!canRedo}
            onClick={redo}
            title="Redo (Ctrl Shift Z)"
          >
            <Redo2 size={17} />
          </button>
          <span className="divider" />
          <button
            aria-label="Comments"
            className="control relative"
            title="Comments"
            onClick={() => open('comments')}
          >
            <MessageSquare size={17} />
            {!!openComments && (
              <span className="absolute top-1.5 right-1 size-2 rounded-full bg-brand" />
            )}
          </button>
        </div>
        <ExportMenu onExport={onExport} hasCanvas={mode !== 'document'} />
        <Button
          variant="primary"
          aria-label="Share"
          title="Share"
          onClick={() => {
            setCopied(false);
            open('share');
          }}
          className="max-sm:px-2.5"
        >
          <Link2 size={16} />
          <span className="hidden sm:block">Share</span>
        </Button>
      </div>
      {overlay === 'share' && (
        <Popup title="Share file" onClose={() => open(null)}>
          <h3 className="mb-2 font-semibold">{doc.title}</h3>
          <p className="mb-4 leading-relaxed text-muted">
            {online
              ? 'Anyone who can reach this workspace server can open and edit this file.'
              : sync.publish
                ? 'This file is local. Saving it to the workspace server lets everyone with server access edit it.'
                : 'This file is on this device. Export a DrawX file to share a copy, or start the sync server to collaborate.'}
          </p>
          {online ? (
            <div className="flex items-center gap-2">
              <input
                className="field"
                readOnly
                aria-label="File link"
                value={shareUrl.href}
                onClick={(e) => e.currentTarget.select()}
              />
              <Button
                variant="primary"
                disabled={pending}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareUrl.href);
                    setCopied(true);
                  } catch {
                    sync.setError('Copy the link from the address field.');
                  }
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied' : 'Copy link'}
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              {sync.publish && (
                <Button variant="primary" disabled={pending} onClick={sync.publish}>
                  Save to server
                </Button>
              )}
              <Button onClick={() => onExport('json')}>Export a copy</Button>
            </div>
          )}
        </Popup>
      )}
    </header>
  );
}
