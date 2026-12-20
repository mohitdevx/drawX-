import { describe, expect, it } from 'vitest';
import {
  computeAutoLayout,
  createDocumentFromTemplate,
  exportDiagramBody,
  ICON_CATALOG,
  parseDsl,
  searchIcons,
  serializeDsl,
} from '@drawx/shared-types';

describe('shared-types Eraser DSL, Layout, Icons, and Export', () => {
  it('parses Eraser-style groups, node properties, chains, and branching', () => {
    const dsl = `
      // Edge layer
      Client [icon: gen-client, color: emerald] > Gateway [icon: aws-api-gateway]

      VPC [color: blue, icon: net-vpc] {
        API [icon: gen-node]
        Cache [icon: db-redis]
        DB [icon: db-postgres]
      }

      Gateway > API: HTTPS
      API > Cache, DB: Read/Write
      API --> Audit: Async
    `;

    const parsed = parseDsl(dsl);

    expect(parsed.groups.length).toBe(1);
    expect(parsed.groups[0].label).toBe('VPC');
    expect(parsed.nodes.find((n) => n.id === 'api')?.groupId).toBe('vpc');
    expect(parsed.nodes.find((n) => n.id === 'client')?.icon).toBe('gen-client');
    expect(parsed.edges.length).toBe(5);
    expect(parsed.edges.some((e) => e.style === 'dashed' && e.label === 'Async')).toBe(true);
  });

  it('computes hierarchical elkjs auto-layout with groups and nodes', async () => {
    const base = createDocumentFromTemplate('test-layout', 'cloud-microservices');
    const parsed = parseDsl(base.dsl);
    const laidOut = await computeAutoLayout({
      ...base,
      nodes: parsed.nodes,
      edges: parsed.edges,
      groups: parsed.groups,
    });

    expect(laidOut.nodes.length).toBeGreaterThan(3);
    expect(laidOut.groups.length).toBe(1);
    expect(laidOut.groups[0].size.width).toBeGreaterThanOrEqual(280);
    expect(laidOut.nodes.some((n) => n.position.x > 0 || n.position.y > 0)).toBe(true);
  });

  it('searches the icon catalog by keyword and category', () => {
    expect(ICON_CATALOG.length).toBeGreaterThanOrEqual(30);
    const awsIcons = searchIcons('lambda', 'aws');
    expect(awsIcons.length).toBe(1);
    expect(awsIcons[0].id).toBe('aws-lambda');
  });

  it('serializes DSL and exports json, mermaid, and markdown', () => {
    const doc = createDocumentFromTemplate('diag-1', 'ci-cd-flowchart');
    const parsed = parseDsl(doc.dsl);
    const full = { ...doc, nodes: parsed.nodes, edges: parsed.edges, groups: parsed.groups };

    const dslOut = serializeDsl(full);
    expect(dslOut.length).toBeGreaterThan(10);

    const mermaid = exportDiagramBody(full, 'mermaid');
    expect(mermaid).toContain('flowchart TD');

    const md = exportDiagramBody(full, 'markdown');
    expect(md).toContain('```mermaid');

    const json = JSON.parse(exportDiagramBody(full, 'json'));
    expect(json.id).toBe('diag-1');
  });
});
