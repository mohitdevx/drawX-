import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeAutoLayout,
  createDocumentFromTemplate,
  parseDsl,
  type DiagramDocument,
} from '@drawx/shared-types';

const API_URL = import.meta.env.VITE_SYNC_API_URL ?? 'http://localhost:3001';
const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:3002';

function makeInitialDoc(): DiagramDocument {
  const base = createDocumentFromTemplate('default', 'cloud-microservices');
  const parsed = parseDsl(base.dsl);
  return {
    ...base,
    nodes: parsed.nodes.map((n, idx) => ({
      ...n,
      position: { x: 80 + (idx % 3) * 260, y: 100 + Math.floor(idx / 3) * 140 },
    })),
    edges: parsed.edges,
    groups: parsed.groups,
  };
}

export function useDiagramSync() {
  const [diagrams, setDiagrams] = useState<DiagramDocument[]>([]);
  const [activeId, setActiveId] = useState<string>('default');
  const [doc, setDoc] = useState<DiagramDocument>(makeInitialDoc);
  const [connected, setConnected] = useState(false);
  const [presenceCount, setPresenceCount] = useState(1);
  const [undoStack, setUndoStack] = useState<DiagramDocument[]>([]);
  const [redoStack, setRedoStack] = useState<DiagramDocument[]>([]);
  const saveTimerRef = useRef<number | null>(null);

  const refreshList = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/diagrams`);
      if (res.ok) {
        const list = (await res.json()) as DiagramDocument[];
        setDiagrams(list);
      }
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [listRes, docRes] = await Promise.all([
          fetch(`${API_URL}/api/diagrams`),
          fetch(`${API_URL}/api/diagrams/${encodeURIComponent(activeId)}`),
        ]);
        if (mounted && listRes.ok) {
          setDiagrams((await listRes.json()) as DiagramDocument[]);
        }
        if (mounted && docRes.ok) {
          const loaded = (await docRes.json()) as DiagramDocument;
          setDoc(loaded);
        }
      } catch {
        // Fallback when sync-server is offline
      }
    };

    void load();

    const ws = new WebSocket(`${WS_URL}?diagramId=${encodeURIComponent(activeId)}`);
    ws.addEventListener('open', () => setConnected(true));
    ws.addEventListener('close', () => setConnected(false));
    ws.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data as string) as {
          type?: string;
          diagramId?: string;
          count?: number;
          data?: DiagramDocument;
        };
        if (msg.type === 'presence' && typeof msg.count === 'number') {
          setPresenceCount(msg.count);
        } else if (msg.type === 'diagram:updated' && msg.data) {
          if (msg.data.id === activeId) {
            setDoc(msg.data);
          }
          void refreshList();
        } else if (msg.type === 'diagram:deleted') {
          void refreshList();
        }
      } catch {
        // Ignore malformed WS payloads
      }
    });

    return () => {
      mounted = false;
      ws.close();
    };
  }, [activeId, refreshList]);

  const persist = useCallback(
    async (next: DiagramDocument) => {
      try {
        const res = await fetch(`${API_URL}/api/diagrams/${encodeURIComponent(next.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        });
        if (res.ok) {
          await refreshList();
        }
      } catch {
        // Optimistic local state survives offline
      }
    },
    [refreshList]
  );

  const commitChange = useCallback(
    (next: DiagramDocument, recordHistory = true) => {
      if (recordHistory) {
        setUndoStack((prev) => [...prev.slice(-29), doc]);
        setRedoStack([]);
      }
      const stamped = { ...next, updatedAt: new Date().toISOString() };
      setDoc(stamped);

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        void persist(stamped);
      }, 180);
    },
    [doc, persist]
  );

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, doc]);
    setDoc(prev);
    void persist(prev);
  }, [doc, persist, undoStack]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, doc]);
    setDoc(next);
    void persist(next);
  }, [doc, persist, redoStack]);

  const runAutoLayout = useCallback(
    async (direction?: 'RIGHT' | 'DOWN') => {
      const laidOut = await computeAutoLayout(doc, direction);
      commitChange(laidOut);
    },
    [commitChange, doc]
  );

  const applyDsl = useCallback(
    async (dsl: string, autoLayout = true) => {
      const parsed = parseDsl(dsl);
      const next: DiagramDocument = {
        ...doc,
        dsl,
        nodes: parsed.nodes,
        edges: parsed.edges,
        groups: parsed.groups,
      };
      const finalDoc = autoLayout ? await computeAutoLayout(next) : next;
      commitChange(finalDoc);
    },
    [commitChange, doc]
  );

  const createDiagram = useCallback(
    async (templateId: string, customTitle?: string) => {
      const id = `diag-${Date.now().toString(36)}`;
      const base = createDocumentFromTemplate(id, templateId);
      if (customTitle?.trim()) {
        base.title = customTitle.trim();
      }
      const parsed = parseDsl(base.dsl);
      const laidOut = await computeAutoLayout({
        ...base,
        nodes: parsed.nodes,
        edges: parsed.edges,
        groups: parsed.groups,
      });
      await persist(laidOut);
      setActiveId(id);
      setDoc(laidOut);
      setUndoStack([]);
      setRedoStack([]);
    },
    [persist]
  );

  const deleteDiagram = useCallback(
    async (id: string) => {
      try {
        await fetch(`${API_URL}/api/diagrams/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await refreshList();
        if (id === activeId) {
          const next = diagrams.find((d) => d.id !== id);
          if (next) {
            setActiveId(next.id);
          }
        }
      } catch {
        // Ignore offline errors
      }
    },
    [activeId, diagrams, refreshList]
  );

  return {
    diagrams,
    activeId,
    setActiveId,
    doc,
    connected,
    presenceCount,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    commitChange,
    runAutoLayout,
    applyDsl,
    createDiagram,
    deleteDiagram,
  };
}
