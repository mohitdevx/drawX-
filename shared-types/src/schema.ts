export type DiagramType = 'architecture' | 'flowchart' | 'sequence' | 'erd';

export type NodeShape =
  'box' | 'oval' | 'diamond' | 'cylinder' | 'note' | 'text' | 'code' | 'image' | 'draw' | 'line';

export type EdgeStyle = 'solid' | 'dashed';

export interface DiagramNode {
  id: string;
  label: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  shape?: NodeShape;
  groupId?: string;
  fields?: string[];
  position: { x: number; y: number };
  data?: Record<string, unknown>;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  style?: EdgeStyle;
  bidirectional?: boolean;
  routing?: 'elbow' | 'straight' | 'curve';
  sourceField?: string;
  targetField?: string;
}

export interface DiagramGroup {
  id: string;
  label: string;
  color?: string;
  icon?: string;
  parentId?: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface DiagramDocument {
  id: string;
  title: string;
  type: DiagramType;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups: DiagramGroup[];
  dsl: string;
  notes: string;
  comments?: CommentThread[];
  folder?: string;
  updatedAt: string;
}

export interface CommentThread {
  id: string;
  target?: string;
  position?: { x: number; y: number };
  resolved?: boolean;
  messages: { author: string; body: string; time: string }[];
}
