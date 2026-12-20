import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

describe("project configuration", () => {
  it("has required root config and docker files", () => {
    const requiredFiles = [
      ".oxlintrc.json",
      "eslint.config.mjs",
      "docker-compose.yaml",
      "docker-compose.dev.yaml",
      ".editorconfig",
      ".prettierrc",
      ".env.example",
    ];

    for (const file of requiredFiles) {
      expect(existsSync(resolve(root, file)), `Missing ${file}`).toBe(true);
    }
  });
});
