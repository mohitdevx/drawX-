import { useCallback, useMemo, useState, type DragEvent, type RefObject } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  serializeDsl,
  type DiagramDocument,
  type DiagramEdge,
  type DiagramNode,
  type IconEntry,
} from '@drawx/shared-types';
import { DeviceNodeCard } from '../molecules/DeviceNodeCard';
import { GroupFrameNode } from '../molecules/GroupFrameNode';
import { InspectorPanel } from '../molecules/InspectorPanel';
import { CanvasToolbar } from './CanvasToolbar';

interface DiagramCanvasProps {
  doc: DiagramDocument;
  darkMode: boolean;
  canvasRef: RefObject<HTMLDivElement | null>;
  onChange: (next: DiagramDocument) => void;
  onAutoLayout: (direction: 'RIGHT' | 'DOWN') => void;
}

const NODE_TYPES = {
  deviceNode: DeviceNodeCard,
  groupNode: GroupFrameNode,
};

function DiagramCanvasInner({
  doc,
  darkMode,
  canvasRef,
  onChange,
  onAutoLayout,
}: DiagramCanvasProps) {
  const { screenToFlowPosition, fitView } = useReactFlow();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const handleLabelChange = useCallback(
    (nodeId: string, nextLabel: string) => {
      const updatedNodes = doc.nodes.map((n) => (n.id === nodeId ? { ...n, label: nextLabel } : n));
      const nextDoc = { ...doc, nodes: updatedNodes };
      onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
    },
    [doc, onChange]
  );

  const rfNodes: Node[] = useMemo(() => {
    const groupNodes: Node[] = doc.groups.map((g) => ({
      id: `group-${g.id}`,
      type: 'groupNode',
      position: g.position,
      style: { width: g.size.width, height: g.size.height, zIndex: 0 },
      data: { label: g.label, color: g.color, icon: g.icon },
    }));

    const serviceNodes: Node[] = doc.nodes.map((n) => ({
      id: n.id,
      type: 'deviceNode',
      position: n.position,
      parentId: n.groupId ? `group-${n.groupId}` : undefined,
      extent: n.groupId ? ('parent' as const) : undefined,
      style: { zIndex: 10 },
      data: {
        label: n.label,
        subtitle: n.subtitle,
        icon: n.icon,
        color: n.color,
        shape: n.shape,
        onLabelChange: handleLabelChange,
      },
    }));

    return [...groupNodes, ...serviceNodes];
  }, [doc.groups, doc.nodes, handleLabelChange]);

  const rfEdges: Edge[] = useMemo(
    () =>
      doc.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: e.style === 'dashed',
        style: {
          stroke: '#64748b',
          strokeWidth: 1.75,
          strokeDasharray: e.style === 'dashed' ? '5 4' : undefined,
        },
        labelStyle: { fill: darkMode ? '#e2e8f0' : '#0f172a', fontWeight: 500, fontSize: 11 },
        labelBgStyle: { fill: darkMode ? '#0f172a' : '#f8fafc', fillOpacity: 0.9 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
      })),
    [darkMode, doc.edges]
  );

  const handleNodeDragStop = useCallback(
    (_: unknown, node: Node) => {
      if (node.id.startsWith('group-')) {
        const gId = node.id.slice('group-'.length);
        onChange({
          ...doc,
          groups: doc.groups.map((g) => (g.id === gId ? { ...g, position: node.position } : g)),
        });
      } else {
        onChange({
          ...doc,
          nodes: doc.nodes.map((n) => (n.id === node.id ? { ...n, position: node.position } : n)),
        });
      }
    },
    [doc, onChange]
  );

  const handleConnect = useCallback(
    (conn: Connection) => {
      if (!conn.source || !conn.target) return;
      const newEdge: DiagramEdge = {
        id: `${conn.source}-${conn.target}-${Date.now().toString(36)}`,
        source: conn.source,
        target: conn.target,
        style: 'solid',
      };
      const nextDoc = { ...doc, edges: [...doc.edges, newEdge] };
      onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
    },
    [doc, onChange]
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData('application/drawx-icon');
      if (!raw) return;
      const icon = JSON.parse(raw) as IconEntry;
      const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const newNode: DiagramNode = {
        id: `${icon.id}-${Date.now().toString(36)}`,
        label: icon.name,
        icon: icon.id,
        position: pos,
      };
      const nextDoc = { ...doc, nodes: [...doc.nodes, newNode] };
      onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
    },
    [doc, onChange, screenToFlowPosition]
  );

  const handleAddBlankNode = () => {
    const newNode: DiagramNode = {
      id: `service-${Date.now().toString(36)}`,
      label: `Service ${doc.nodes.length + 1}`,
      icon: 'gen-server',
      color: 'blue',
      position: { x: 160 + (doc.nodes.length % 4) * 50, y: 140 + (doc.nodes.length % 4) * 40 },
    };
    const nextDoc = { ...doc, nodes: [...doc.nodes, newNode] };
    onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
    setSelectedNodeId(newNode.id);
    setSelectedEdgeId(null);
  };

  const handleAddGroup = () => {
    const newGroup = {
      id: `group-${Date.now().toString(36)}`,
      label: `VPC / Cluster ${doc.groups.length + 1}`,
      color: 'blue',
      icon: 'net-vpc',
      position: { x: 80 + doc.groups.length * 40, y: 80 + doc.groups.length * 40 },
      size: { width: 420, height: 260 },
    };
    const nextDoc = { ...doc, groups: [...doc.groups, newGroup] };
    onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
  };

  const handleAddNote = () => {
    const newNode: DiagramNode = {
      id: `note-${Date.now().toString(36)}`,
      label: 'Architecture Note',
      subtitle: 'Double-click to edit',
      shape: 'note',
      color: 'amber',
      position: { x: 200, y: 200 },
    };
    onChange({ ...doc, nodes: [...doc.nodes, newNode] });
    setSelectedNodeId(newNode.id);
    setSelectedEdgeId(null);
  };

  const selectedNode = doc.nodes.find((n) => n.id === selectedNodeId);
  const selectedEdge = doc.edges.find((e) => e.id === selectedEdgeId);

  return (
    <div
      ref={canvasRef}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }}
      onDrop={handleDrop}
      className={`relative h-full flex-1 ${darkMode ? 'bg-[#090B10]' : 'bg-slate-50'}`}
    >
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={NODE_TYPES}
        onNodeDragStop={handleNodeDragStop}
        onConnect={handleConnect}
        onNodeClick={(_, node) => {
          if (!node.id.startsWith('group-')) {
            setSelectedNodeId(node.id);
            setSelectedEdgeId(null);
          }
        }}
        onEdgeClick={(_, edge) => {
          setSelectedEdgeId(edge.id);
          setSelectedNodeId(null);
        }}
        onPaneClick={() => {
          setSelectedNodeId(null);
          setSelectedEdgeId(null);
        }}
        fitView
        colorMode={darkMode ? 'dark' : 'light'}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color={darkMode ? '#1e293b' : '#cbd5e1'}
        />
        <Controls />
        <MiniMap
          nodeColor={darkMode ? '#38bdf8' : '#0284c7'}
          maskColor={darkMode ? 'rgba(9, 11, 16, 0.7)' : 'rgba(241, 245, 249, 0.7)'}
        />
      </ReactFlow>

      <InspectorPanel
        selectedNode={selectedNode}
        selectedEdge={selectedEdge}
        onUpdateNode={(updated) => {
          const nextDoc = {
            ...doc,
            nodes: doc.nodes.map((n) => (n.id === updated.id ? updated : n)),
          };
          onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
        }}
        onDeleteNode={(id) => {
          const nextDoc = {
            ...doc,
            nodes: doc.nodes.filter((n) => n.id !== id),
            edges: doc.edges.filter((e) => e.source !== id && e.target !== id),
          };
          onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
          setSelectedNodeId(null);
        }}
        onUpdateEdge={(updated) => {
          const nextDoc = {
            ...doc,
            edges: doc.edges.map((e) => (e.id === updated.id ? updated : e)),
          };
          onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
        }}
        onDeleteEdge={(id) => {
          const nextDoc = { ...doc, edges: doc.edges.filter((e) => e.id !== id) };
          onChange({ ...nextDoc, dsl: serializeDsl(nextDoc) });
          setSelectedEdgeId(null);
        }}
        onClose={() => {
          setSelectedNodeId(null);
          setSelectedEdgeId(null);
        }}
      />

      <CanvasToolbar
        onAddNode={handleAddBlankNode}
        onAddGroup={handleAddGroup}
        onAddNote={handleAddNote}
        onAutoLayout={onAutoLayout}
        onFitView={() => void fitView({ duration: 300 })}
      />
    </div>
  );
}

export function DiagramCanvas(props: DiagramCanvasProps) {
  return (
    <ReactFlowProvider>
      <DiagramCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
