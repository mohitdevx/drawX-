export type DiagramType = 'architecture' | 'flowchart' | 'sequence' | 'erd';

export type NodeShape = 'box' | 'oval' | 'diamond' | 'cylinder' | 'note';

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
  updatedAt: string;
}
