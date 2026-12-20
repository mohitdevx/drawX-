import { useCallback, useEffect, useRef, useState } from 'react';
import { createStore, del, get, set, update, values } from 'idb-keyval';
import {
  createDocumentFromTemplate,
  parseDsl,
  storefront,
  type DiagramDocument as Doc,
} from '@drawx/shared-types';
import { layout } from './layout';

const host = location.hostname;
const secure = location.protocol === 'https:';
const API =
  (import.meta.env.VITE_SYNC_API_URL ?? `${location.protocol}//${host}:3001`) + '/api/diagrams';
const WS = import.meta.env.VITE_WS_URL ?? `${secure ? 'wss' : 'ws'}://${host}:3002`;
const files = createStore('drawx-files', 'files');
const versions = createStore('drawx-history', 'history');
const requestId =
  new URLSearchParams(location.search).get('file') || localStorage.getItem('drawx-active');
const example = storefront('starter');
export const newId = () => 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export async function historyFor(id: string) {
  return (await get<Doc[]>(id, versions)) ?? [];
}
function snapshot(doc: Doc) {
  return update<Doc[]>(doc.id, (list) => [doc, ...(list ?? []).slice(0, 14)], versions);
}
function setLocation(id: string) {
  localStorage.setItem('drawx-active', id);
  const url = new URL(location.href);
  url.searchParams.set('file', id);
  history.replaceState(null, '', url);
}

export function useDiagramSync() {
  const [diagrams, setDiagrams] = useState<Doc[]>([example]);
  const [doc, setDoc] = useState(example);
  const current = useRef(doc);
  const [online, setOnline] = useState(false);
  const onlineRef = useRef(online);
  onlineRef.current = online;
  const [socket, setSocket] = useState<WebSocket>();
  const [incomingFile, setIncomingFile] = useState<{ id: string; title: string } | null>(null);
  const [presenceCount, setPresenceCount] = useState(1);
  const [pending, setPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [past, setPast] = useState<Doc[]>([]);
  const [future, setFuture] = useState<Doc[]>([]);
  const revision = useRef(0);
  const serverStamp = useRef(new Map<string, string>());
  const [serverIds, setServerIds] = useState<Set<string>>(new Set());
  const skipping = useRef(new Set<string>());
  const queue = useRef(new Map<string, Doc>());
  const writing = useRef(new Map<string, Promise<void>>());
  const timers = useRef(new Map<string, number>());
  const checkpoint = useRef(0);
  const lastChange = useRef({ time: 0, field: '' });

  const show = useCallback((next: Doc) => {
    current.current = next;
    setDoc(next);
    setDiagrams((list) => [next, ...list.filter((d) => d.id !== next.id)]);
  }, []);

  const select = useCallback(
    (next: Doc) => {
      revision.current++;
      checkpoint.current = 0;
      lastChange.current = { time: 0, field: '' };
      show(next);
      setPast([]);
      setFuture([]);
      setLocation(next.id);
      setIncomingFile((cur) => (cur?.id === next.id ? null : cur));
    },
    [show]
  );

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(API, { signal: AbortSignal.timeout(3500) });
      if (!res.ok) return false;
      const remote = (await res.json()) as Doc[];
      setOnline(true);
      const remoteIds = new Set(remote.map((entry) => entry.id));
      for (const entry of remote) serverStamp.current.set(entry.id, entry.updatedAt);
      for (const knownId of Array.from(serverStamp.current.keys())) {
        if (!remoteIds.has(knownId)) serverStamp.current.delete(knownId);
      }
      setServerIds(remoteIds);
      setDiagrams((old) => {
        const localOnly = old.filter((d) => !remoteIds.has(d.id));
        const merged = [...remote, ...localOnly];
        merged.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        return merged;
      });
      const active = current.current;
      const activeRemote = remote.find((d) => d.id === active.id);
      if (
        activeRemote &&
        !queue.current.has(active.id) &&
        !writing.current.has(active.id) &&
        activeRemote.updatedAt > active.updatedAt
      ) {
        revision.current++;
        show(activeRemote);
        setPast([]);
        setFuture([]);
      }
      return true;
    } catch {
      return false;
    }
  }, [show]);

  const syncDiagramById = useCallback(async (id: string, event: string) => {
    if (event === 'diagram:deleted') {
      serverStamp.current.delete(id);
      setServerIds((old) => {
        if (!old.has(id)) return old;
        const next = new Set(old);
        next.delete(id);
        return next;
      });
      setDiagrams((list) => list.filter((d) => d.id !== id));
      setIncomingFile((cur) => (cur?.id === id ? null : cur));
      return;
    }
    try {
      const res = await fetch(API + '/' + encodeURIComponent(id), {
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) return;
      const fetched = (await res.json()) as Doc;
      const isNew = !serverStamp.current.has(id);
      setOnline(true);
      serverStamp.current.set(id, fetched.updatedAt);
      setServerIds((old) => (old.has(id) ? old : new Set(old).add(id)));
      setDiagrams((list) => [fetched, ...list.filter((d) => d.id !== id)]);
      if (isNew && current.current.id !== id && !skipping.current.has(id)) {
        setIncomingFile({ id: fetched.id, title: fetched.title });
      }
    } catch {
      // Non-fatal; drawer refresh will reconcile later
    }
  }, []);

  const localError = useCallback(
    () => setError('Device storage failed. Export a copy before closing this tab.'),
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const start = revision.current;
    async function load() {
      const [local, remote] = await Promise.all([
        values<Doc>(files).catch(() => {
          localError();
          return [];
        }),
        fetch(API, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3500)]) })
          .then((res) => (res.ok ? (res.json() as Promise<Doc[]>) : null))
          .catch(() => null),
      ]);
      if (controller.signal.aborted) return;
      setOnline(!!remote);
      for (const entry of remote ?? []) serverStamp.current.set(entry.id, entry.updatedAt);
      setServerIds(new Set(serverStamp.current.keys()));
      const list = [...(remote ?? [])];
      for (const entry of local) {
        if (!serverStamp.current.has(entry.id)) list.push(entry);
        else {
          // An interrupted edit and a server version both exist. Retain them independently.
          const recovered = { ...entry, id: newId(), title: entry.title + ' (offline copy)' };
          list.push(recovered);
          void set(recovered.id, recovered, files)
            .then(() => del(entry.id, files))
            .catch(localError);
        }
      }
      if (!list.length) list.push(example);
      if (revision.current !== start) {
        setDiagrams((old) => [...old, ...list.filter((d) => !old.some((o) => o.id === d.id))]);
        return;
      }
      const next =
        list.find((d) => d.id === requestId) ?? list.find((d) => d.id === 'default') ?? list[0];
      setDiagrams(list);
      show(next);
      if (requestId && next.id !== requestId && location.search)
        setError('The linked file could not be found. Opened another workspace file.');
      if (next === example) void set(example.id, example, files).catch(localError);
    }
    void load();
    return () => controller.abort();
  }, [localError, show]);

  const flush = useCallback(
    (id: string) => {
      const next = queue.current.get(id);
      if (!next || writing.current.has(id)) return;
      queue.current.delete(id);
      const write = async () => {
        try {
          const res = await fetch(API + '/' + encodeURIComponent(id), {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'X-DrawX-Base': serverStamp.current.get(id) ?? 'new',
            },
            body: JSON.stringify(next),
            signal: AbortSignal.timeout(10000),
          });
          if (res.status === 409) {
            const { latest } = (await res.json()) as { latest: Doc | null };
            const draft = queue.current.get(id) ?? next;
            queue.current.delete(id);
            clearTimeout(timers.current.get(id));
            const copy = { ...draft, id: newId(), title: draft.title + ' (conflict copy)' };
            if (latest) serverStamp.current.set(id, latest.updatedAt);
            else serverStamp.current.delete(id);
            setDiagrams((list) => [
              copy,
              ...(latest ? [latest] : []),
              ...list.filter((d) => d.id !== id),
            ]);
            if (current.current.id === id) select(copy);
            setError(
              'Someone changed the file before your save. Your edits are in a separate local copy.'
            );
            await set(copy.id, copy, files).catch(localError);
            return;
          }
          if (!res.ok) throw new Error();
          const saved = (await res.json()) as Doc;
          serverStamp.current.set(id, saved.updatedAt);
          setServerIds((old) => (old.has(id) ? old : new Set(old).add(id)));
          await del(id, files).catch(localError);
        } catch {
          setOnline(false);
          setError('Sync interrupted. Edits are saved locally. Reload to reconnect.');
          const draft = queue.current.get(id) ?? next;
          queue.current.delete(id);
          await set(id, draft, files).catch(localError);
        } finally {
          writing.current.delete(id);
          if (queue.current.has(id)) flush(id);
          else setPending(queue.current.size + writing.current.size > 0);
        }
      };
      writing.current.set(id, write());
    },
    [localError, select]
  );

  const save = useCallback(
    (next: Doc, publish = false) => {
      revision.current++;
      const stamped = { ...next, updatedAt: new Date().toISOString() };
      show(stamped);
      if (
        !online ||
        (!publish &&
          !serverStamp.current.has(next.id) &&
          !queue.current.has(next.id) &&
          !writing.current.has(next.id))
      ) {
        void set(next.id, stamped, files).catch(localError);
        return;
      }
      setPending(true);
      queue.current.set(next.id, stamped);
      clearTimeout(timers.current.get(next.id));
      timers.current.set(
        next.id,
        window.setTimeout(() => flush(next.id), 260)
      );
    },
    [show, online, flush, localError]
  );

  useEffect(() => {
    function leave(event: BeforeUnloadEvent) {
      if (queue.current.size || writing.current.size) {
        for (const id of queue.current.keys()) flush(id);
        event.preventDefault();
      }
    }
    window.addEventListener('beforeunload', leave);
    return () => window.removeEventListener('beforeunload', leave);
  }, [flush]);

  const activeId = doc.id;
  const remoteFile = online && serverIds.has(activeId);
  const connected = !!socket && remoteFile;
  useEffect(() => {
    let closed = false;
    let timer: number;
    let retryTimer: number;
    let ws: WebSocket;
    const channel = remoteFile ? activeId : '__workspace__';
    function connect() {
      ws = new WebSocket(WS + '?diagramId=' + encodeURIComponent(channel));
      const accept = (incoming: Doc) => {
        if (
          closed ||
          current.current.id !== activeId ||
          queue.current.has(activeId) ||
          writing.current.has(activeId)
        )
          return;
        if (
          incoming.id !== activeId ||
          incoming.updatedAt <= (serverStamp.current.get(activeId) ?? '')
        )
          return;
        serverStamp.current.set(activeId, incoming.updatedAt);
        revision.current++;
        show(incoming);
        setPast([]);
        setFuture([]);
      };
      ws.addEventListener('open', () => {
        if (closed) return;
        setSocket(ws);
        if (!onlineRef.current) {
          void refresh().then((ok) => {
            if (!ok && !closed) {
              retryTimer = window.setTimeout(() => void refresh(), 2500);
            }
          });
        } else if (remoteFile) {
          // Catch up on edits made while another file was open or the socket was down.
          fetch(API + '/' + encodeURIComponent(activeId))
            .then(async (res) => {
              if (res.ok) accept(await res.json());
            })
            .catch(() => ws.close());
        }
      });
      ws.addEventListener('close', () => {
        if (!closed) {
          setSocket(undefined);
          setPresenceCount(1);
          timer = window.setTimeout(connect, 4000);
        }
      });
      ws.addEventListener('message', (event) => {
        if (closed) return;
        const msg = JSON.parse(event.data) as {
          type?: string;
          count?: number;
          diagramId?: string;
          event?: string;
          data?: Doc;
        };
        if (msg.type === 'workspace:changed' && msg.diagramId && msg.event) {
          void syncDiagramById(msg.diagramId, msg.event);
          return;
        }
        if (current.current.id !== activeId || skipping.current.has(activeId)) return;
        if (msg.type === 'presence' && typeof msg.count === 'number') setPresenceCount(msg.count);
        if (msg.type === 'diagram:updated' && msg.data) accept(msg.data);
        if (msg.type === 'diagram:deleted') {
          serverStamp.current.delete(activeId);
          setServerIds((old) => {
            if (!old.has(activeId)) return old;
            const next = new Set(old);
            next.delete(activeId);
            return next;
          });
          const copy = {
            ...current.current,
            id: newId(),
            title: current.current.title + ' (recovered)',
          };
          setDiagrams((list) => list.filter((d) => d.id !== activeId));
          select(copy);
          void set(copy.id, copy, files).catch(localError);
          setError('This file was deleted elsewhere. You are viewing a recovered copy.');
        }
      });
    }
    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      clearTimeout(retryTimer);
      ws.close();
      setSocket(undefined);
    };
  }, [activeId, remoteFile, select, show, localError, refresh, syncDiagramById]);

  const commitChange = useCallback(
    (next: Doc, field = '') => {
      const previous = current.current;
      if (previous.id !== next.id) return;
      const now = Date.now();
      if (!field || field !== lastChange.current.field || now - lastChange.current.time > 750) {
        setPast((list) => [...list.slice(-49), previous]);
      }
      if (now - checkpoint.current > 60000) {
        void snapshot(previous).catch(localError);
        checkpoint.current = now;
      }
      lastChange.current = { time: now, field };
      setFuture([]);
      save(next);
    },
    [save, localError]
  );

  function undo() {
    if (!past.length) return;
    setPast(past.slice(0, -1));
    setFuture([...future, doc]);
    save(past[past.length - 1]);
  }
  function redo() {
    if (!future.length) return;
    setFuture(future.slice(0, -1));
    setPast([...past, doc]);
    save(future[future.length - 1]);
  }
  async function arrange(next: Doc, direction?: 'RIGHT' | 'DOWN') {
    const start = revision.current;
    setBusy(true);
    try {
      const result = await layout(next, direction);
      if (revision.current !== start) throw new Error('The file changed during layout. Try again.');
      commitChange(result);
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  function applyDsl(dsl: string, type = doc.type) {
    const parsed = parseDsl(dsl, type);
    const byId = new Map(doc.nodes.map((n) => [n.id, n]));
    const nodes = parsed.nodes.map((n) => ({ ...n, data: byId.get(n.id)?.data }));
    const routes = new Map(doc.edges.map((e) => [e.source + '>' + e.target, e.routing]));
    for (const edge of parsed.edges) edge.routing = routes.get(edge.source + '>' + edge.target);
    return arrange({ ...doc, type, dsl, ...parsed, nodes });
  }
  async function createDiagram(source: string | Doc) {
    const id = newId();
    let next: Doc;
    if (typeof source !== 'string') next = { ...source, id };
    else if (source === 'storefront') next = storefront(id);
    else if (source === 'blank')
      next = { ...createDocumentFromTemplate(id), title: 'Untitled', dsl: '', notes: '' };
    else {
      const base = createDocumentFromTemplate(id, source);
      next = await layout({ ...base, ...parseDsl(base.dsl, base.type) });
    }
    select(next);
    save(next, true);
  }
  async function deleteDiagram(id: string) {
    if (diagrams.length < 2) return;
    clearTimeout(timers.current.get(id));
    queue.current.delete(id);
    await writing.current.get(id);
    if (online && serverIds.has(id)) {
      skipping.current.add(id);
      try {
        const res = await fetch(API + '/' + encodeURIComponent(id), { method: 'DELETE' });
        if (!res.ok && res.status !== 404) throw new Error('Unable to delete this file.');
        serverStamp.current.delete(id);
        setServerIds((old) => {
          if (!old.has(id)) return old;
          const next = new Set(old);
          next.delete(id);
          return next;
        });
      } finally {
        skipping.current.delete(id);
      }
    }
    await del(id, files);
    await del(id, versions);
    const remaining = diagrams.filter((d) => d.id !== id);
    setDiagrams(remaining);
    if (activeId === id) select(remaining[0]);
  }

  const openIncoming = useCallback(async () => {
    if (!incomingFile) return;
    const targetId = incomingFile.id;
    setIncomingFile(null);
    const localMatch = diagrams.find((d) => d.id === targetId);
    if (localMatch) {
      select(localMatch);
      return;
    }
    try {
      const res = await fetch(API + '/' + encodeURIComponent(targetId), {
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) return;
      const fetched = (await res.json()) as Doc;
      serverStamp.current.set(fetched.id, fetched.updatedAt);
      setServerIds((old) => (old.has(fetched.id) ? old : new Set(old).add(fetched.id)));
      select(fetched);
    } catch {
      setError('Could not load the new diagram.');
    }
  }, [incomingFile, diagrams, select]);

  return {
    diagrams,
    doc,
    publish: online && !serverIds.has(activeId) ? () => save(doc, true) : undefined,
    select,
    refresh,
    incomingFile,
    dismissIncoming: () => setIncomingFile(null),
    openIncoming,
    socket: remoteFile ? socket : undefined,
    online: remoteFile,
    connected,
    presenceCount,
    pending,
    busy,
    error,
    setError,
    canUndo: !!past.length,
    canRedo: !!future.length,
    undo,
    redo,
    commitChange,
    arrange,
    applyDsl,
    createDiagram,
    deleteDiagram,
  };
}
