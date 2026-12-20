import type {
  DiagramDocument,
  DiagramEdge,
  DiagramGroup,
  DiagramNode,
  DiagramType,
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
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'node'
  );
}

function parsePropsBlock(propStr?: string): ElementProps {
  if (!propStr) return {};
  const result: ElementProps = {};
  const inner = propStr.trim().replace(/^\[|\]$/g, '');
  const pairRegex = /([a-zA-Z_]+)\s*:\s*("([^"]*)"|'([^']*)'|([^,\]]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pairRegex.exec(inner)) !== null) {
    const key = match[1].toLowerCase();
    const val = (match[3] ?? match[4] ?? match[5] ?? '')
      .trim()
      .replace(/\\(u005d|n|q|\\)/g, (_, code) =>
        code === 'n' ? '\n' : code === 'q' ? '"' : code === 'u005d' ? ']' : '\\'
      );
    if (key === 'icon') result.icon = val;
    else if (key === 'color') result.color = val;
    else if (key === 'label') result.label = val;
    else if (key === 'subtitle') result.subtitle = val;
    else if (
      key === 'shape' &&
      (val === 'box' ||
        val === 'oval' ||
        val === 'diamond' ||
        val === 'cylinder' ||
        ['note', 'text', 'code', 'image', 'draw', 'line'].includes(val))
    ) {
      result.shape = val as NodeShape;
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

const ARROW_PATTERN = /(<->|<>|-->|->|<-|--|>|<)/g;

export function parseDsl(dsl: string, type: DiagramType = 'architecture'): ParsedDslResult {
  let entity: DiagramNode | undefined;
  const endpoint = (token: string, groupId?: string) => {
    const [name, field] = type === 'erd' ? token.split('.', 2) : [token];
    return { node: ensureNode(nodesMap, name, groupId), field };
  };
  const nodesMap = new Map<string, DiagramNode>();
  const groupsMap = new Map<string, DiagramGroup>();
  const edges: DiagramEdge[] = [];
  const groupStack: string[] = [];

  for (const rawLine of dsl.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;

    if (entity) {
      if (line === '}') entity = undefined;
      else entity.fields!.push(line);
      continue;
    }

    // Closing brace for a group
    if (line === '}') {
      groupStack.pop();
      continue;
    }

    // Group opening: e.g. `VPC Subnet [color: blue, icon: net-vpc] {`
    const groupOpenMatch = line.match(/^([^{}\n]+?)\s*(?:\[([^\]]*)\])?\s*\{\s*$/);
    if (groupOpenMatch) {
      if (type === 'erd') {
        entity = ensureNode(nodesMap, line.slice(0, -1).trim());
        entity.fields = [];
        continue;
      }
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

    // Ignore operators within quoted labels and property lists, keeping offsets intact.
    const masked = body.replace(/"(?:\\.|[^"\\])*"|\[[^\]]*\]/g, (part) => ' '.repeat(part.length));
    if (ARROW_PATTERN.test(masked)) {
      ARROW_PATTERN.lastIndex = 0;
      const tokens: string[] = [];
      const operators: string[] = [];
      let lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = ARROW_PATTERN.exec(masked)) !== null) {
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
          const { node: leftNode, field: leftField } = endpoint(leftToken, activeGroupId);
          for (const rightToken of rightParts) {
            const { node: rightNode, field: rightField } = endpoint(rightToken, activeGroupId);
            const source = isReversed ? rightNode.id : leftNode.id;
            const target = isReversed ? leftNode.id : rightNode.id;
            edges.push({
              id: `${source}-${target}-${edges.length + 1}`,
              source,
              target,
              sourceField: isReversed ? rightField : leftField,
              targetField: isReversed ? leftField : rightField,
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

  // Human-readable references for simple names, stable IDs for duplicates and aliases.
  const refs = new Map<string, string>();
  for (const item of [...doc.nodes, ...doc.groups]) {
    const simple =
      slugifyId(item.label) === item.id &&
      /^[\w -]+$/.test(item.label) &&
      !item.label.includes('--');
    refs.set(item.id, simple ? item.label : item.id);
  }

  function declaration(item: DiagramNode | DiagramGroup) {
    const name = refs.get(item.id)!;
    const props = {
      label: name === item.label ? undefined : item.label,
      icon: item.icon,
      color: item.color,
      shape: 'shape' in item ? item.shape : undefined,
      subtitle: 'subtitle' in item ? item.subtitle : undefined,
    };
    const entries: string[] = [];
    for (const [key, value] of Object.entries(props)) {
      if (!value) continue;
      const escaped = value
        .replaceAll('\\', '\\\\')
        .replaceAll('"', '\\q')
        .replaceAll('\n', '\\n')
        .replaceAll(']', '\\u005d');
      entries.push(key + ': ' + (/^[\w-]+$/.test(escaped) ? escaped : '"' + escaped + '"'));
    }
    return name + (entries.length ? ' [' + entries.join(', ') + ']' : '');
  }

  const contents = (parent?: string, indent = '') => {
    for (const node of doc.nodes.filter((n) => n.groupId === parent)) {
      const name = indent + declaration(node);
      if (doc.type === 'erd' && node.fields) {
        lines.push(name + ' {', ...node.fields.map((f) => indent + '  ' + f), indent + '}');
      } else lines.push(name);
    }
    for (const group of doc.groups.filter((g) => g.parentId === parent)) {
      lines.push(indent + declaration(group) + ' {');
      contents(group.id, indent + '  ');
      lines.push(indent + '}');
    }
  };
  contents();
  if (doc.edges.length) lines.push('');
  for (const edge of doc.edges) {
    const source =
      (refs.get(edge.source) ?? edge.source) + (edge.sourceField ? '.' + edge.sourceField : '');
    const target =
      (refs.get(edge.target) ?? edge.target) + (edge.targetField ? '.' + edge.targetField : '');
    const arrow = edge.bidirectional ? '<>' : edge.style === 'dashed' ? '-->' : '>';
    lines.push([source, arrow, target].join(' ') + (edge.label ? ': ' + edge.label : ''));
  }
  return lines.join('\n').trim();
}
