import type {
  DiagramDocument,
  DiagramEdge,
  DiagramGroup,
  DiagramNode,
  EdgeStyle,
  NodeShape,
} from './schema.js';

export interface ParsedDslResult {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups: DiagramGroup[];
}

interface ElementProps {
  icon?: string;
  color?: string;
  shape?: NodeShape;
  label?: string;
  subtitle?: string;
}

function slugifyId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'node';
}

function parsePropsBlock(propStr?: string): ElementProps {
  if (!propStr) return {};
  const result: ElementProps = {};
  const inner = propStr.trim().replace(/^\[|\]$/g, '');
  const pairRegex = /([a-zA-Z_]+)\s*:\s*("([^"]*)"|'([^']*)'|([^,\]]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pairRegex.exec(inner)) !== null) {
    const key = match[1].toLowerCase();
    const val = (match[3] ?? match[4] ?? match[5] ?? '').trim();
    if (key === 'icon') result.icon = val;
    else if (key === 'color') result.color = val;
    else if (key === 'label') result.label = val;
    else if (key === 'subtitle') result.subtitle = val;
    else if (
      key === 'shape' &&
      (val === 'box' || val === 'oval' || val === 'diamond' || val === 'cylinder' || val === 'note')
    ) {
      result.shape = val;
    }
  }
  return result;
}

function parseNodeToken(token: string): { id: string; label: string; props: ElementProps } {
  const bracketMatch = token.trim().match(/^(.+?)\s*(\[[^\]]*\])\s*$/);
  const rawName = (bracketMatch ? bracketMatch[1] : token).trim().replace(/^["']|["']$/g, '');
  const props = parsePropsBlock(bracketMatch?.[2]);
  const id = slugifyId(rawName);
  const label = props.label ?? rawName;
  return { id, label, props };
}

function ensureNode(
  nodesMap: Map<string, DiagramNode>,
  token: string,
  groupId?: string
): DiagramNode {
  const { id, label, props } = parseNodeToken(token);
  const existing = nodesMap.get(id);
  if (existing) {
    if (props.icon) existing.icon = props.icon;
    if (props.color) existing.color = props.color;
    if (props.shape) existing.shape = props.shape;
    if (props.label) existing.label = props.label;
    if (props.subtitle) existing.subtitle = props.subtitle;
    if (groupId && !existing.groupId) existing.groupId = groupId;
    return existing;
  }

  const created: DiagramNode = {
    id,
    label,
    icon: props.icon,
    color: props.color,
    shape: props.shape,
    subtitle: props.subtitle,
    groupId,
    position: { x: 0, y: 0 },
  };
  nodesMap.set(id, created);
  return created;
}

function splitTopLevelCommas(segment: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inBracket = false;
  let inQuote = false;
  let quoteChar = '';

  for (const ch of segment) {
    if ((ch === '"' || ch === "'") && (!inQuote || quoteChar === ch)) {
      inQuote = !inQuote;
      quoteChar = inQuote ? ch : '';
    } else if (!inQuote && ch === '[') {
      inBracket = true;
    } else if (!inQuote && ch === ']') {
      inBracket = false;
    } else if (!inQuote && !inBracket && ch === ',') {
      if (current.trim()) parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const ARROW_PATTERN = /\s*(<->|<>|-->|->|<-|--|>|<)\s*/g;

export function parseDsl(dsl: string): ParsedDslResult {
  const nodesMap = new Map<string, DiagramNode>();
  const groupsMap = new Map<string, DiagramGroup>();
  const edges: DiagramEdge[] = [];
  const groupStack: string[] = [];

  for (const rawLine of dsl.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;

    // Closing brace for a group
    if (line === '}') {
      groupStack.pop();
      continue;
    }

    // Group opening: e.g. `VPC Subnet [color: blue, icon: net-vpc] {`
    const groupOpenMatch = line.match(/^([^{}\n]+?)\s*(?:\[([^\]]*)\])?\s*\{\s*$/);
    if (groupOpenMatch) {
      const rawTitle = groupOpenMatch[1].trim().replace(/^["']|["']$/g, '');
      const props = parsePropsBlock(groupOpenMatch[2]);
      const groupId = slugifyId(rawTitle);
      const parentId = groupStack[groupStack.length - 1];

      if (!groupsMap.has(groupId)) {
        groupsMap.set(groupId, {
          id: groupId,
          label: props.label ?? rawTitle,
          color: props.color ?? 'blue',
          icon: props.icon,
          parentId,
          position: { x: 0, y: 0 },
          size: { width: 380, height: 240 },
        });
      }
      groupStack.push(groupId);
      continue;
    }

    const activeGroupId = groupStack[groupStack.length - 1];

    // Check if line contains relationship arrows outside brackets/quotes
    let label: string | undefined;
    let body = line;

    // Extract trailing `: Label` if it's after arrows (not inside `[icon: foo]`)
    const lastBracketIdx = line.lastIndexOf(']');
    const colonAfterBrackets = line.indexOf(':', lastBracketIdx > -1 ? lastBracketIdx : 0);
    if (colonAfterBrackets > -1 && ARROW_PATTERN.test(line.slice(0, colonAfterBrackets))) {
      body = line.slice(0, colonAfterBrackets).trim();
      label = line.slice(colonAfterBrackets + 1).trim();
    }
    ARROW_PATTERN.lastIndex = 0;

    if (ARROW_PATTERN.test(body)) {
      ARROW_PATTERN.lastIndex = 0;
      const tokens: string[] = [];
      const operators: string[] = [];
      let lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = ARROW_PATTERN.exec(body)) !== null) {
        tokens.push(body.slice(lastIndex, m.index).trim());
        operators.push(m[1]);
        lastIndex = m.index + m[0].length;
      }
      tokens.push(body.slice(lastIndex).trim());

      for (let i = 0; i < operators.length; i++) {
        const op = operators[i];
        const leftParts = splitTopLevelCommas(tokens[i]);
        const rightParts = splitTopLevelCommas(tokens[i + 1]);
        const isDashed: EdgeStyle = op === '--' || op === '-->' ? 'dashed' : 'solid';
        const isReversed = op === '<' || op === '<-';
        const bidirectional = op === '<>' || op === '<->';

        for (const leftToken of leftParts) {
          const leftNode = ensureNode(nodesMap, leftToken, activeGroupId);
          for (const rightToken of rightParts) {
            const rightNode = ensureNode(nodesMap, rightToken, activeGroupId);
            const source = isReversed ? rightNode.id : leftNode.id;
            const target = isReversed ? leftNode.id : rightNode.id;
            edges.push({
              id: `${source}-${target}-${edges.length + 1}`,
              source,
              target,
              label,
              style: isDashed,
              bidirectional,
            });
          }
        }
      }
      continue;
    }

    // Standalone node declaration (e.g. `WebServer [icon: aws-ec2, color: orange]`)
    ensureNode(nodesMap, line, activeGroupId);
  }

  return {
    nodes: Array.from(nodesMap.values()),
    edges,
    groups: Array.from(groupsMap.values()),
  };
}

export function serializeDsl(doc: DiagramDocument): string {
  const lines: string[] = [];
  const groupedNodes = new Map<string, DiagramNode[]>();
  const ungroupedNodes: DiagramNode[] = [];

  for (const node of doc.nodes) {
    if (node.groupId) {
      const list = groupedNodes.get(node.groupId) ?? [];
      list.push(node);
      groupedNodes.set(node.groupId, list);
    } else {
      ungroupedNodes.push(node);
    }
  }

  const formatProps = (items: Array<[string, string | undefined]>) => {
    const entries = items
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v && /[\s,]/.test(v) ? `"${v}"` : v}`);
    return entries.length > 0 ? ` [${entries.join(', ')}]` : '';
  };

  for (const group of doc.groups) {
    const props = formatProps([
      ['color', group.color],
      ['icon', group.icon],
    ]);
    lines.push(`${group.label}${props} {`);
    for (const node of groupedNodes.get(group.id) ?? []) {
      const nProps = formatProps([
        ['icon', node.icon],
        ['color', node.color],
        ['shape', node.shape],
      ]);
      lines.push(`  ${node.label}${nProps}`);
    }
    lines.push('}');
    lines.push('');
  }

  for (const node of ungroupedNodes) {
    const nProps = formatProps([
      ['icon', node.icon],
      ['color', node.color],
      ['shape', node.shape],
    ]);
    if (nProps) {
      lines.push(`${node.label}${nProps}`);
    }
  }

  if (doc.edges.length > 0 && lines.length > 0) {
    lines.push('');
  }

  const nodeById = new Map(doc.nodes.map((n) => [n.id, n]));
  for (const edge of doc.edges) {
    const sourceLabel = nodeById.get(edge.source)?.label ?? edge.source;
    const targetLabel = nodeById.get(edge.target)?.label ?? edge.target;
    const arrow = edge.bidirectional ? '<>' : edge.style === 'dashed' ? '-->' : '>';
    lines.push(
      edge.label
        ? `${sourceLabel} ${arrow} ${targetLabel}: ${edge.label}`
        : `${sourceLabel} ${arrow} ${targetLabel}`
    );
  }

  return lines.join('\n').trim();
}
