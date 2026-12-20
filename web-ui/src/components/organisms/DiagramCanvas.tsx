import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  Background,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  ViewportPortal,
  type Node,
  type XYPosition,
  type Edge,
} from '@xyflow/react';
import {
  findIcon,
  serializeDsl,
  type DiagramDocument as Doc,
  type DiagramNode,
  type IconEntry,
} from '@drawx/shared-types';
import { MessageSquare } from 'lucide-react';
import {
  absolute,
  dimensions,
  flowEdges,
  flowNodes,
  groupKey,
  removeElements,
  reparent,
} from '../../hooks/graph';
import { newId } from '../../hooks/useDiagramSync';
import { DeviceNodeCard } from '../molecules/DeviceNodeCard';
import { GroupFrameNode } from '../molecules/GroupFrameNode';
import { DrawingLayer } from '../molecules/DrawingLayer';
import { LiveCursors } from '../molecules/LiveCursors';
import { Connector } from '../molecules/Connector';
import { InspectorPanel } from '../molecules/InspectorPanel';
import { CanvasToolbar, shortcut, type Tool } from './CanvasToolbar';
import { IconSidebar } from './IconSidebar';

const nodeTypes = { deviceNode: DeviceNodeCard, groupNode: GroupFrameNode };
const edgeTypes = { connector: Connector };
interface Props {
  doc: Doc;
  dark: boolean;
  socket?: WebSocket;
  busy: boolean;
  canvasRef: RefObject<HTMLDivElement | null>;
  update: (doc: Doc, field?: string) => void;
  arrange: (dir: 'RIGHT' | 'DOWN') => void;
  code: () => void;
  help: () => void;
  generate: () => void;
  comment: (point?: XYPosition, id?: string) => void;
  notify: (message: string) => void;
  focus: { figure?: string };
}
const labels = {
  box: 'Rectangle',
  oval: 'Ellipse',
  diamond: 'Decision',
  cylinder: 'Database',
  note: 'Sticky note',
  text: 'Text',
  code: '// Code block',
  line: 'Line',
  draw: 'Drawing',
};
const modifiers = { selectionKeyCode: null, deleteKeyCode: null, multiSelectionKeyCode: null };
function Inner({
  doc,
  dark,
  socket,
  busy,
  canvasRef,
  update,
  arrange,
  code,
  help,
  generate,
  comment,
  notify,
  focus,
}: Props) {
  const flow = useReactFlow();
  const [tool, setTool] = useState<Tool>('select');
  const [insert, setInsert] = useState(false);
  const [ids, select] = useState<string[]>([]);
  const [from, setFrom] = useState<string>();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const imageInput = useRef<HTMLInputElement>(null);
  const latest = useRef(doc);
  latest.current = doc;
  const graph = useCallback(
    (next: Doc, field?: string) => update({ ...next, dsl: serializeDsl(next) }, field),
    [update]
  );
  const rename = useCallback(
    (id: string, value: string) => {
      const previous = latest.current;
      graph({
        ...previous,
        nodes: previous.nodes.map((n) => (n.id === id ? { ...n, label: value } : n)),
        groups: previous.groups.map((g) => (groupKey(g.id) === id ? { ...g, label: value } : g)),
      });
    },
    [graph]
  );
  const selection = useRef(ids);
  selection.current = ids;
  useLayoutEffect(() => {
    const current = latest.current;
    const mapped = flowNodes(current, rename);
    const selected = new Set(selection.current);
    setNodes((previous) => {
      const byId = new Map(previous.map((n) => [n.id, n]));
      return mapped.map((n) => {
        const old = byId.get(n.id);
        if (
          old &&
          old.data.item === n.data.item &&
          old.data.lifeline === n.data.lifeline &&
          old.data.rename === n.data.rename &&
          !old.dragging &&
          !old.resizing &&
          !!old.selected === selected.has(n.id)
        )
          return old;
        return { ...n, selected: selected.has(n.id) };
      });
    });
  }, [doc.nodes, doc.groups, doc.type, doc.edges.length, rename, setNodes]);
  useLayoutEffect(() => {
    setEdges(
      flowEdges(latest.current, dark).map((e) => ({
        ...e,
        selected: selection.current.includes(e.id),
      }))
    );
  }, [doc.edges, doc.nodes, doc.groups, doc.type, dark]);
  useLayoutEffect(() => {
    const selected = new Set(ids);
    setNodes((list) =>
      list.map((n) =>
        !!n.selected === selected.has(n.id) ? n : { ...n, selected: selected.has(n.id) }
      )
    );
    setEdges((list) =>
      list.map((e) =>
        !!e.selected === selected.has(e.id) ? e : { ...e, selected: selected.has(e.id) }
      )
    );
  }, [ids, setNodes]);
  const fit = useCallback(
    (figure?: string, duration = 0) => {
      const box = canvasRef.current;
      const items = flow.getNodes();
      if (!box || !items.length || !box.clientWidth) return;
      const target = items.find((n) => n.id === groupKey(figure ?? ''));
      const bounds = flow.getNodesBounds(target ? [target] : items);
      if (!target && latest.current.type === 'sequence')
        bounds.height += latest.current.edges.length * 74 + 45;
      const width = box.clientWidth,
        height = box.clientHeight;
      const narrow = width < 540;
      const left = narrow ? 60 : 88,
        right = narrow ? 12 : 48;
      const zoom = Math.max(
        0.08,
        Math.min(
          target ? 1.65 : 1.12,
          (width - left - right) / bounds.width,
          (height - 156) / bounds.height
        )
      );
      void flow.setViewport(
        {
          zoom,
          x: (width + left - right - bounds.width * zoom) / 2 - bounds.x * zoom,
          y: (height - bounds.height * zoom) / 2 - bounds.y * zoom,
        },
        { duration }
      );
    },
    [flow, canvasRef]
  );
  useEffect(() => {
    const container = canvasRef.current!;
    let frame = 0;
    const resize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fit(focus.figure));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [canvasRef, fit, focus]);
  const prevNodeCount = useRef(doc.nodes.length);
  useEffect(() => {
    const previous = prevNodeCount.current;
    prevNodeCount.current = doc.nodes.length;
    if (previous === 0 && doc.nodes.length > 0) {
      const frame = requestAnimationFrame(() => fit(undefined, 200));
      return () => cancelAnimationFrame(frame);
    }
  }, [doc.nodes.length, fit]);

  function choose(next: Tool) {
    setTool(next);
    setFrom(undefined);
    setInsert(false);
    select([]);
  }
  const add = (node: DiagramNode) => {
    const current = latest.current;
    graph({ ...current, nodes: [...current.nodes, reparent(node, node.position, current)] });
    choose('select');
    select([node.id]);
  };
  function addIcon(icon: IconEntry, position?: XYPosition) {
    const r = canvasRef.current!.getBoundingClientRect();
    const pos =
      position ?? flow.screenToFlowPosition({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    add({
      id: newId(),
      label: icon.name,
      icon: icon.id,
      position: { x: pos.x - 92, y: pos.y - 33 },
    });
  }
  function shape(point: XYPosition, size?: { width: number; height: number }, points?: string) {
    if (tool === 'frame') {
      const id = newId();
      const group = {
        id,
        label: 'Figure ' + (doc.groups.length + 1),
        position: size ? point : { x: point.x - 180, y: point.y - 110 },
        size: size ?? { width: 360, height: 220 },
      };
      const next = { ...doc, groups: [...doc.groups, group] };
      graph({
        ...next,
        nodes: doc.nodes.map((n) => (!n.groupId ? reparent(n, n.position, next) : n)),
      });
      choose('select');
      select([groupKey(id)]);
    } else if (tool === 'comment') {
      comment(point);
      choose('select');
    } else if (tool !== 'select' && tool !== 'hand' && tool !== 'connect') {
      const node: DiagramNode = { id: newId(), label: labels[tool], shape: tool, position: point };
      const { width, height } = dimensions(node);
      add({
        ...node,
        data: size ? { ...size, points } : undefined,
        position: size ? point : { x: point.x - width / 2, y: point.y - height / 2 },
      });
    } else {
      select([]);
      setInsert(false);
      setFrom(undefined);
    }
  }
  function connect(source: string, target: string) {
    if (source === target || source.startsWith('frame:') || target.startsWith('frame:')) return;
    const edge = { id: newId(), source, target };
    graph({ ...doc, edges: [...doc.edges, edge] });
    choose('select');
    select([edge.id]);
  }
  function persistPositions(moved: Node[], resize = false) {
    const byId = new Map(moved.map((n) => [n.id, n]));
    const groups = doc.groups.map((g) => {
      const n = byId.get(groupKey(g.id));
      return n
        ? {
            ...g,
            position: n.position,
            size: { width: n.width ?? g.size.width, height: n.height ?? g.size.height },
          }
        : g;
    });
    let membership = false;
    const changed = doc.nodes.map((n) => {
      const movedNode = byId.get(n.id);
      if (!movedNode) return n;
      const next = { ...n, position: movedNode.position };
      if (resize)
        return { ...next, data: { ...n.data, width: movedNode.width, height: movedNode.height } };
      if (n.groupId && byId.has(groupKey(n.groupId))) return next;
      const result = reparent(next, absolute(next, doc), doc);
      if (result.groupId !== n.groupId) membership = true;
      return result;
    });
    const next = { ...doc, groups, nodes: changed };
    if (membership) graph(next);
    else update(next);
  }
  function remove() {
    graph(removeElements(doc, new Set(ids)));
    select([]);
  }
  function duplicate() {
    const aliases = new Map<string, string>();
    const copies = doc.nodes
      .filter((n) => ids.includes(n.id))
      .map((n) => {
        const id = newId();
        aliases.set(n.id, id);
        return { ...n, id, position: { x: n.position.x + 36, y: n.position.y + 44 } };
      });
    if (!copies.length) return;
    const links = doc.edges
      .filter((e) => aliases.has(e.source) && aliases.has(e.target))
      .map((e) => ({
        ...e,
        id: newId(),
        source: aliases.get(e.source)!,
        target: aliases.get(e.target)!,
      }));
    graph({ ...doc, nodes: [...doc.nodes, ...copies], edges: [...doc.edges, ...links] });
    select(copies.map((n) => n.id));
  }
  function loadImage(file: File, point?: XYPosition) {
    if (file.size > 3500000 || !/^image\/(png|jpeg|gif|webp)$/.test(file.type)) {
      notify('Choose a PNG, JPEG, GIF or WebP under 3.5 MB.');
      return;
    }
    const r = canvasRef.current!.getBoundingClientRect();
    const position =
      point ?? flow.screenToFlowPosition({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const img = new Image();
      img.addEventListener('error', () => notify('Could not open image.'));
      img.addEventListener('load', () => {
        const scale = Math.min(360 / img.width, 280 / img.height, 1);
        const width = img.width * scale,
          height = img.height * scale;
        add({
          id: newId(),
          label: file.name,
          shape: 'image',
          position: { x: position.x - width / 2, y: position.y - height / 2 },
          data: { src: reader.result, width, height },
        });
      });
      img.src = String(reader.result);
    });
    reader.readAsDataURL(file);
  }
  useEffect(() => {
    const editable = (e: Event) =>
      document.querySelector('dialog[open]') ||
      (e.target instanceof HTMLElement &&
        e.target.closest('input,textarea,select,[contenteditable=true]'));
    const keys = (e: KeyboardEvent) => {
      if (editable(e)) return;
      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key === 'd' && ids.length) {
        e.preventDefault();
        duplicate();
      } else if (cmd && e.key === 'a') {
        e.preventDefault();
        select(doc.nodes.map((n) => n.id));
      } else if (cmd || e.altKey) return;
      else if (e.key === 'Escape') choose('select');
      else if (e.key === '/') {
        e.preventDefault();
        setInsert(true);
      } else if (e.key === '?') help();
      else if (e.key === '1') fit(undefined, 200);
      else if ((e.key === 'Delete' || e.key === 'Backspace') && ids.length) {
        e.preventDefault();
        remove();
      } else {
        const next = shortcut(e.key);
        if (next) choose(next);
      }
    };
    const paste = (e: ClipboardEvent) => {
      if (!editable(e) && e.clipboardData?.files[0]) loadImage(e.clipboardData.files[0]);
    };
    window.addEventListener('keydown', keys);
    window.addEventListener('paste', paste);
    return () => {
      window.removeEventListener('keydown', keys);
      window.removeEventListener('paste', paste);
    };
  });
  const drawing = tool === 'draw' || tool === 'line';
  const placing = tool !== 'select' && tool !== 'hand';
  return (
    <div
      ref={canvasRef}
      className={`relative h-full min-w-0 flex-1 overflow-hidden bg-board ${placing ? 'drawx-insert' : tool === 'hand' ? 'drawx-pan' : ''} ${tool === 'connect' ? 'connecting' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={(e) => {
        e.preventDefault();
        const pos = flow.screenToFlowPosition({ x: e.clientX, y: e.clientY });
        const icon = findIcon(e.dataTransfer.getData('application/drawx-icon'));
        if (icon) addIcon(icon, pos);
        else if (e.dataTransfer.files[0]) loadImage(e.dataTransfer.files[0], pos);
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        {...modifiers}
        connectionMode={ConnectionMode.Loose}
        colorMode={dark ? 'dark' : 'light'}
        minZoom={0.08}
        maxZoom={3}
        attributionPosition="bottom-right"
        zoomOnDoubleClick={false}
        nodesDraggable={tool === 'select'}
        nodesConnectable={tool === 'select' || tool === 'connect'}
        elementsSelectable={false}
        panOnDrag={!placing}
        panOnScroll
        selectionOnDrag={false}
        preventScrolling
        onNodesChange={(changes) => {
          onNodesChange(changes);
          if (changes.some((c) => c.type === 'dimensions' && c.resizing === false)) {
            const changed = new Set(changes.map((c) => ('id' in c ? c.id : '')));
            requestAnimationFrame(() =>
              persistPositions(
                flow.getNodes().filter((n) => changed.has(n.id)),
                true
              )
            );
          }
        }}
        onNodeDragStop={(_, node, moved) => persistPositions(moved.length ? moved : [node])}
        onConnect={(c) => connect(c.source, c.target)}
        onNodeClick={(e, node) => {
          setInsert(false);
          if (tool === 'connect') {
            if (from) connect(from, node.id);
            else {
              setFrom(node.id);
              select([node.id]);
            }
            return;
          }
          if (placing) {
            shape(flow.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
            return;
          }
          if (tool === 'select')
            select(
              e.shiftKey
                ? ids.includes(node.id)
                  ? ids.filter((id) => id !== node.id)
                  : [...ids, node.id]
                : [node.id]
            );
        }}
        onEdgeClick={(_, edge) => {
          if (tool === 'select') select([edge.id]);
        }}
        onPaneClick={(e) => shape(flow.screenToFlowPosition({ x: e.clientX, y: e.clientY }))}
      >
        <Background gap={20} size={1.15} color={dark ? '#333944' : '#dce1ea'} />
        <ViewportPortal>
          {socket && <LiveCursors socket={socket} canvas={canvasRef} />}
          {doc.comments
            ?.filter((c) => c.position && !c.resolved)
            .map((c) => (
              <button
                key={c.id}
                className="absolute z-10 rounded-full rounded-bl-none bg-blue-600 p-2 text-white shadow-md"
                style={{ left: c.position!.x, top: c.position!.y }}
                title={c.messages[0]?.body}
                onClick={() => comment(undefined, c.id)}
              >
                <MessageSquare size={16} />
              </button>
            ))}
        </ViewportPortal>
      </ReactFlow>
      {(drawing || tool === 'box' || tool === 'oval' || tool === 'frame' || tool === 'note') && (
        <DrawingLayer key={tool} tool={tool} finish={shape} />
      )}
      <CanvasToolbar
        tool={tool}
        setTool={choose}
        insert={insert}
        toggleInsert={() => setInsert(!insert)}
        fit={() => fit(undefined, 220)}
        explain={help}
        generate={generate}
        arrange={arrange}
        busy={busy}
        showCode={code}
      />
      {placing && (
        <span className="pointer-events-none absolute bottom-16 left-1/2 z-10 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-center text-xs text-panel">
          {tool === 'connect'
            ? from
              ? 'Choose a target'
              : 'Choose two nodes'
            : drawing
              ? 'Drag to draw'
              : ['box', 'oval', 'frame', 'note'].includes(tool)
                ? 'Click or drag to add ' + tool
                : 'Click to place ' + tool}{' '}
          · Esc
        </span>
      )}
      {insert && (
        <IconSidebar
          close={() => setInsert(false)}
          addIcon={addIcon}
          choose={(next) => {
            setInsert(false);
            if (next === 'dsl') code();
            else if (next === 'image') imageInput.current?.click();
            else choose(next);
          }}
        />
      )}
      <input
        type="file"
        ref={imageInput}
        className="hidden"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={(e) => {
          if (e.target.files?.[0]) loadImage(e.target.files[0]);
          e.target.value = '';
        }}
      />
      {ids.length > 0 && !placing && (
        <InspectorPanel
          key={ids.join(',')}
          doc={doc}
          ids={ids}
          update={graph}
          remove={remove}
          duplicate={duplicate}
          close={() => select([])}
        />
      )}
    </div>
  );
}

export function DiagramCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Inner {...props} />
    </ReactFlowProvider>
  );
}
