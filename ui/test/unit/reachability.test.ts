import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import metadata from "../../../osdk/ontology-metadata.json";

const src = resolve(import.meta.dirname, "../../src");
const files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.includes("awai-osdk"));
const code = files.map((f) => readFileSync(join(src, f), "utf8")).join("\n");
const camel = (key: string) => key.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());

describe("every current Action is reachable from a screen", () => {
  const actions = Object.keys((metadata as { actionTypes: Record<string, unknown> }).actionTypes);
  it.each(actions)("action %s", (apiName) => {
    expect(code).toMatch(new RegExp(`(?:useAction|applyAction)\\(\\s*${camel(apiName)}\\b`));
  });
});
