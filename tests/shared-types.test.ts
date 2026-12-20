import { describe, expect, it } from "vitest";
import { exportDiagramBody, ICON_CATALOG, parseDsl } from "@drawx/shared-types";

describe("shared-types", () => {
  it("parses DSL nodes and edges", () => {
    const dsl = `
      api [label: "API Gateway", icon: "aws-api-gateway"]
      db [label: "Postgres", icon: "postgresql"]
      api -> db : queries
    `;
    const result = parseDsl(dsl);
    expect(result.nodes.length).toBeGreaterThanOrEqual(2);
    expect(result.edges.length).toBeGreaterThanOrEqual(1);
  });

  it("exposes a non-empty icon catalog", () => {
    expect(Array.isArray(ICON_CATALOG)).toBe(true);
    expect(ICON_CATALOG.length).toBeGreaterThan(0);
  });

  it("exports diagram document to JSON", () => {
    const doc = {
      id: "diag-1",
      title: "Test Diagram",
      nodes: [],
      edges: [],
      groups: [],
      notes: "",
      dsl: "",
      updatedAt: new Date().toISOString(),
    };
    const json = exportDiagramBody(doc, "json");
    const parsed = JSON.parse(json);
    expect(parsed.id).toBe("diag-1");
    expect(parsed.title).toBe("Test Diagram");
  });
});
