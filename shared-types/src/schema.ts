export type DiagramType = 'architecture' | 'flowchart' | 'sequence' | 'erd';

export interface DiagramNode {
  id: string;
  label: string;
  icon?: string;
  groupId?: string;
  position: { x: number; y: number };
  data?: Record<string, unknown>;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface DiagramGroup {
  id: string;
  label: string;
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
