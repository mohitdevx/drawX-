import { useEffect, useRef, useState } from 'react';
import { toPng, toSvg } from 'html-to-image';
import { exportDiagramBody, serializeDsl, type IconEntry } from '@drawx/shared-types';
import { useDiagramSync } from './hooks/useDiagramSync';
import type { ExportChoice } from './components/molecules/ExportMenu';
import type { WorkspaceMode } from './components/molecules/ModeSwitcher';
import { TopNav } from './components/organisms/TopNav';
import { FileExplorerDrawer } from './components/organisms/FileExplorerDrawer';
import { IconSidebar } from './components/organisms/IconSidebar';
import { DiagramCanvas } from './components/organisms/DiagramCanvas';
import { DslNotesPane } from './components/organisms/DslNotesPane';

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  URL.revokeObjectURL(url);
}

export function App() {
  const {
    diagrams,
    activeId,
    setActiveId,
    doc,
    connected,
    presenceCount,
    canUndo,
    canRedo,
    undo,
    redo,
    commitChange,
    runAutoLayout,
    applyDsl,
    createDiagram,
    deleteDiagram,
  } = useDiagramSync();

  const [mode, setMode] = useState<WorkspaceMode>('both');
  const [filesOpen, setFilesOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.target instanceof HTMLElement && e.target.closest('.cm-editor')) return;
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [redo, undo]);

  const handleAddNode = (icon: IconEntry) => {
    const nextNode = {
      id: `${icon.id}-${Date.now().toString(36)}`,
      label: icon.name,
      icon: icon.id,
      position: {
        x: 120 + (doc.nodes.length % 4) * 55,
        y: 120 + (doc.nodes.length % 4) * 45,
      },
    };
    const nextDoc = { ...doc, nodes: [...doc.nodes, nextNode] };
    commitChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
  };

  const handleExport = async (choice: ExportChoice) => {
    if (choice === 'png' && canvasRef.current) {
      const dataUrl = await toPng(canvasRef.current, { backgroundColor: darkMode ? '#090B10' : '#f8fafc' });
      downloadDataUrl(dataUrl, `${doc.id}.png`);
      return;
    }
    if (choice === 'svg' && canvasRef.current) {
      const dataUrl = await toSvg(canvasRef.current);
      downloadDataUrl(dataUrl, `${doc.id}.svg`);
      return;
    }
    if (choice === 'mermaid') {
      downloadText(exportDiagramBody(doc, 'mermaid'), `${doc.id}.mmd`, 'text/plain');
      return;
    }
    if (choice === 'dsl') {
      downloadText(exportDiagramBody(doc, 'dsl'), `${doc.id}.eraser`, 'text/plain');
      return;
    }
    if (choice === 'markdown') {
      downloadText(exportDiagramBody(doc, 'markdown'), `${doc.id}.md`, 'text/markdown');
      return;
    }
    downloadText(exportDiagramBody(doc, 'json'), `${doc.id}.json`, 'application/json');
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <TopNav
        title={doc.title}
        diagramType={doc.type}
        mode={mode}
        connected={connected}
        presenceCount={presenceCount}
        darkMode={darkMode}
        canUndo={canUndo}
        canRedo={canRedo}
        onToggleFiles={() => setFilesOpen((o) => !o)}
        onTitleChange={(title) => commitChange({ ...doc, title })}
        onTypeChange={(type) => commitChange({ ...doc, type })}
        onModeChange={setMode}
        onUndo={undo}
        onRedo={redo}
        onAutoLayout={() => void runAutoLayout()}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onExport={(c) => void handleExport(c)}
      />

      <div className="flex flex-1 overflow-hidden">
        <FileExplorerDrawer
          open={filesOpen}
          diagrams={diagrams}
          activeId={activeId}
          onSelect={(id) => setActiveId(id)}
          onCreateFromTemplate={(tplId) => void createDiagram(tplId)}
          onDelete={(id) => void deleteDiagram(id)}
          onClose={() => setFilesOpen(false)}
        />

        {mode !== 'document' && <IconSidebar onAddNode={handleAddNode} />}

        {mode !== 'document' && (
          <DiagramCanvas
            doc={doc}
            darkMode={darkMode}
            canvasRef={canvasRef}
            onChange={(next) => commitChange(next)}
            onAutoLayout={(dir) => void runAutoLayout(dir)}
          />
        )}

        {mode !== 'canvas' && (
          <DslNotesPane
            dsl={doc.dsl}
            notes={doc.notes}
            fullWidth={mode === 'document'}
            onCompileDsl={(dsl) => void applyDsl(dsl, true)}
            onUpdateNotes={(notes) => commitChange({ ...doc, notes })}
          />
        )}
      </div>
    </div>
  );
}
