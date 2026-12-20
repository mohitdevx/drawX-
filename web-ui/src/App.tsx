import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { GripVertical, X } from 'lucide-react';
import { useDiagramSync } from './hooks/useDiagramSync';
import { download } from './hooks/export';
import { Popup } from './components/atoms/Popup';
import type { WorkspaceMode } from './components/molecules/ModeSwitcher';
import { TopNav, type Overlay } from './components/organisms/TopNav';
import { FileExplorerDrawer, VersionHistory } from './components/organisms/FileExplorerDrawer';
import { DiagramCanvas } from './components/organisms/DiagramCanvas';
import { DslNotesPane } from './components/organisms/DslNotesPane';
import { Comments, type CommentAnchor } from './components/organisms/Comments';

const GenerateDiagram = lazy(() =>
  import('./components/organisms/GenerateDiagram').then((m) => ({ default: m.GenerateDiagram }))
);
const shortcuts = [
  ['Insert tools and icons', '/'],
  ['Select / pan', 'V / H'],
  ['Rectangle / ellipse', 'R / O'],
  ['Connector / line', 'A / L'],
  ['Pencil / text', 'D / T'],
  ['Sticky note / figure', 'N / F'],
  ['Pin a comment', 'C'],
  ['Fit canvas', '1'],
  ['Select multiple', 'Shift + click'],
  ['Duplicate', 'Ctrl D'],
  ['Undo / redo', 'Ctrl Z / Ctrl Shift Z'],
  ['Apply diagram code', 'Ctrl Enter'],
  ['Cancel tool', 'Esc'],
];

export function App() {
  const sync = useDiagramSync();
  const { doc, commitChange, setError } = sync;
  const [mode, setMode] = useState<WorkspaceMode>(() =>
    window.innerWidth < 740 ? 'canvas' : 'both'
  );
  const [code, setCode] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('drawx-theme') === 'dark');
  const [width, setWidth] = useState(() => Number(localStorage.getItem('drawx-width')) || 34);
  const [overlay, open] = useState<Overlay>(null);
  const [anchor, setAnchor] = useState<CommentAnchor>({});
  const [focus, refit] = useState<{ figure?: string }>({});
  const canvasRef = useRef<HTMLDivElement>(null);
  const close = () => open(null);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('drawx-theme', dark ? 'dark' : 'light');
  }, [dark]);
  useEffect(() => {
    setCode(false);
    refit({});
  }, [doc.id]);
  useEffect(() => {
    document.title = doc.title + ' · DrawX';
  }, [doc.title]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (overlay || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('input, textarea, [contenteditable=true]')
      )
        return;
      e.preventDefault();
      if (e.shiftKey) sync.redo();
      else sync.undo();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [overlay, sync]);
  const changeMode = (next: WorkspaceMode) => {
    setMode(next);
    if (next === 'document') setCode(false);
  };
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-panel">
      <TopNav
        sync={sync}
        mode={mode}
        dark={dark}
        overlay={overlay}
        open={(panel) => {
          setAnchor({});
          open(panel);
        }}
        changeMode={changeMode}
        toggleTheme={() => setDark(!dark)}
        onExport={(choice) =>
          void download(doc, choice, canvasRef.current).catch((e) => setError(e.message))
        }
      />
      <main className="flex min-h-0 flex-1 max-[740px]:flex-col">
        <div
          className={
            mode === 'canvas'
              ? 'hidden'
              : mode === 'both'
                ? 'relative flex w-(--split) shrink-0 border-r border-stroke max-[740px]:h-[41%] max-[740px]:w-full max-[740px]:border-r-0 max-[740px]:border-b'
                : 'flex min-h-0 flex-1'
          }
          style={{ '--split': 'clamp(318px,' + width + 'vw,65vw)' } as React.CSSProperties}
        >
          <DslNotesPane
            key={doc.id}
            doc={doc}
            dark={dark}
            code={code}
            onCode={setCode}
            busy={sync.busy}
            fullWidth={mode === 'document'}
            onNotes={(notes) => commitChange({ ...doc, notes }, 'notes')}
            onCompile={async (dsl, type) => {
              if (await sync.applyDsl(dsl, type)) {
                setMode('both');
                refit({});
              }
            }}
            onFigure={(figure) => {
              if (!doc.groups.some((g) => g.id === figure)) {
                setError('That figure is no longer on the canvas.');
                return;
              }
              setMode('both');
              refit({ figure });
            }}
          />
          {mode === 'both' && (
            <button
              aria-label="Resize document"
              title="Drag to resize, double-click to reset"
              className="group absolute inset-y-0 -right-1 z-30 flex w-2 touch-none cursor-col-resize items-center justify-center hover:bg-brand/20 max-[740px]:hidden"
              onDoubleClick={() => {
                setWidth(34);
                localStorage.removeItem('drawx-width');
              }}
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  setWidth(Math.max(22, Math.min(65, (e.clientX / innerWidth) * 100)));
              }}
              onPointerUp={() => localStorage.setItem('drawx-width', String(width))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
                  setWidth((w) => Math.max(22, Math.min(65, w + (e.key === 'ArrowLeft' ? -2 : 2))));
              }}
            >
              <span className="rounded-md border border-stroke bg-panel py-2 text-muted group-hover:text-brand">
                <GripVertical size={12} />
              </span>
            </button>
          )}
        </div>
        {mode !== 'document' && (
          <DiagramCanvas
            socket={sync.presenceCount > 1 ? sync.socket : undefined}
            key={doc.id}
            doc={doc}
            dark={dark}
            canvasRef={canvasRef}
            update={commitChange}
            focus={focus}
            arrange={async (dir) => {
              if (await sync.arrange(doc, dir)) refit({});
            }}
            busy={sync.busy}
            code={() => {
              setCode(true);
              setMode('both');
            }}
            help={() => open('help')}
            generate={() => open('generate')}
            notify={setError}
            comment={(position, id) => {
              setAnchor({ position, id });
              open('comments');
            }}
          />
        )}
      </main>
      {overlay === 'generate' && (
        <Suspense fallback={null}>
          <GenerateDiagram
            doc={doc}
            close={close}
            create={sync.createDiagram}
            apply={async (dsl, type) => {
              const ok = await sync.applyDsl(dsl, type);
              if (ok) refit({});
              return ok;
            }}
          />
        </Suspense>
      )}
      {overlay === 'files' && <FileExplorerDrawer sync={sync} close={close} />}
      {overlay === 'history' && <VersionHistory sync={sync} close={close} />}
      {overlay === 'comments' && (
        <Comments
          anchor={anchor}
          threads={doc.comments ?? []}
          close={close}
          save={(comments) => commitChange({ ...doc, comments })}
        />
      )}
      {overlay === 'help' && (
        <Popup title="Keyboard shortcuts" onClose={close}>
          {shortcuts.map(([name, key]) => (
            <div
              key={name}
              className="flex items-center justify-between gap-2 border-t border-stroke py-2"
            >
              {name}
              <kbd className="rounded bg-soft px-2 py-0.5 text-xs">{key}</kbd>
            </div>
          ))}
        </Popup>
      )}
      {sync.incomingFile && !sync.error && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[60] flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-lg border border-stroke bg-panel px-4 py-2.5 text-sm text-ink shadow-menu"
        >
          <span className="truncate">
            New diagram: <strong>{sync.incomingFile.title}</strong>
          </span>
          <button
            className="rounded-md bg-brand px-2.5 py-1 text-xs font-medium text-white hover:brightness-95"
            onClick={() => void sync.openIncoming()}
          >
            Open
          </button>
          <button
            aria-label="Dismiss new diagram notice"
            className="control p-1"
            onClick={sync.dismissIncoming}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {sync.error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-[60] flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-4 rounded-lg bg-ink px-4 py-3 text-sm text-panel shadow-menu"
        >
          {sync.error}
          <button aria-label="Dismiss" onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
