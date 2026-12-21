import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const descriptor = JSON.parse(readFileSync(resolve(root, "operations/descriptor.json"), "utf8"));
const ontology = JSON.parse(readFileSync(resolve(root, "osdk/ontology.json"), "utf8"));

test("Bunsho descriptor is generated from the app ontology catalog", () => {
  assert.equal(descriptor.appId, "network.awai.bunsho");
  assert.equal(descriptor.screen.id, "app");
  assert.equal(descriptor.operationsModule, "operations/bunsho.mts");
  assert.equal(descriptor.bridgeRegistration.appId, descriptor.appId);
  assert.equal(descriptor.bridgeRegistration.prefix, "bunsho");
  assert.equal(descriptor.bridgeRegistration.operations, "../../apps/bunsho/operations/bunsho.mts");
  assert.deepEqual(descriptor.catalog.objects, [
    "BunshoDocument",
    "DocumentGateway",
    "TransactionalStorage",
    "KotobaSform",
    "CrossHostSession",
    "ValidationEvidence",
  ]);
  assert.deepEqual(descriptor.catalog.actions, [
    "create-bunsho-document",
    "promote-document-to-draft",
    "initiate-cross-host-transfer",
    "run-form-validation",
    "archive-storage-backup",
  ]);
  assert.equal(descriptor.catalog.toolCount, 11);
  assert.equal(descriptor.operations.length, 11);
  assert.equal(descriptor.operations.filter((operation: any) => operation.readOnly).length, 6);
  assert.equal(descriptor.operations.filter((operation: any) => !operation.readOnly).length, 5);
  assert.equal(descriptor.screenTools.length, 2);
  assert.equal(descriptor.screenTools.filter((operation: any) => operation.visibility?.[0] === "app").length, 2);
});

test("every descriptor operation maps to an MCP tool, AG-UI event and A2UI component", () => {
  for (const operation of descriptor.operations) {
    const tool = descriptor.mcpTools.find((entry: any) => entry.operationId === operation.name);
    assert.ok(tool, `missing MCP tool for ${operation.name}`);
    assert.equal(tool.consentRequired, !operation.readOnly);
    assert.equal(tool.resourceUri, "ui://network.awai.bunsho/app");
    const agUi = descriptor.agUiMappings.find((entry: any) => entry.operationId === operation.name);
    assert.ok(agUi, `missing AG-UI mapping for ${operation.name}`);
    assert.equal(agUi.eventName, operation.readOnly ? "STATE_SNAPSHOT" : "ACTION_REQUEST");
    const a2ui = descriptor.a2UiMappings.find((entry: any) => entry.operationId === operation.name);
    assert.ok(a2ui, `missing A2UI mapping for ${operation.name}`);
    assert.equal(a2ui.componentType, operation.readOnly ? "List" : "Button");
  }
  assert.ok(descriptor.a2UiMappings.every((entry: any) => entry.componentType !== "Text" || entry.sourceKind === "function"));
  assert.equal(descriptor.agUiMappings.filter((entry: any) => entry.eventName === "STATE_SNAPSHOT").length, 6);
  assert.equal(descriptor.agUiMappings.filter((entry: any) => entry.eventName === "ACTION_REQUEST").length, 5);
  assert.equal(descriptor.agUiMappings.some((entry: any) => entry.eventName === "TOOL_CALL_START"), false);
  assert.equal(descriptor.a2UiMappings.filter((entry: any) => entry.componentType === "List").length, 6);
  assert.equal(descriptor.a2UiMappings.filter((entry: any) => entry.componentType === "Button").length, 5);
});

test("the operations module is the generated Itonami module shape and exposes the screen descriptor", () => {
  const source = readFileSync(resolve(root, "operations/bunsho.mts"), "utf8");
  assert.match(source, /export const app = descriptor\.app/);
  assert.match(source, /export const screens = \[\{ \.\.\.descriptor\.screen, html: \(\) => buildScreen\(\) \}\]/);
  assert.match(source, /export const operations = \[/);
  assert.match(source, /\.\.\.descriptor\.operations\.map/);
  assert.match(source, /export function call\(/);
  assert.match(source, /consent: \(_args: Record<string, unknown>\) => consent\[operation\.name\]/);
});

test("screen tools carry app-only visibility and consent-gated writes", () => {
  assert.deepEqual(descriptor.screenTools.map((operation: any) => operation.name), ["get_state", "put_state"]);
  assert.deepEqual(descriptor.screenTools.map((operation: any) => operation.visibility), [["app"], ["app"]]);
  assert.equal(descriptor.screenTools.find((operation: any) => operation.name === "put_state").destructive, true);
  assert.equal(descriptor.screenTools.find((operation: any) => operation.name === "put_state").readOnly, false);
});

test("the screen module embeds the real app body bundle and marks MCP mode", () => {
  const screen = readFileSync(resolve(root, "operations/screen.mts"), "utf8");
  const main = readFileSync(resolve(root, "ui/src/main.tsx"), "utf8");
  assert.match(screen, /readFileSync\(resolve\(dist, "app\.js"\)/);
  assert.match(screen, /globalThis\.__BUNSHO_MCP__=true/);
  assert.match(screen, /readFileSync\(resolve\(dist, "style\.css"\)/);
  assert.match(main, /bunsho_get_state/);
  assert.match(main, /bunsho_put_state/);
  assert.match(main, /engine\.execute =/);
});

test("the generated module loads and serves tools and the app-body screen", async () => {
  const mod = await import("./bunsho.mts");
  assert.equal(mod.app.appId, "network.awai.bunsho");
  assert.equal(mod.operations.length, 13);
  assert.deepEqual(
    mod.operations.map((operation: any) => `bunsho_${operation.name}`),
    [
      "bunsho_list_bunsho_document",
      "bunsho_list_document_gateway",
      "bunsho_list_transactional_storage",
      "bunsho_list_kotoba_sform",
      "bunsho_list_cross_host_session",
      "bunsho_list_validation_evidence",
      "bunsho_create_bunsho_document",
      "bunsho_promote_document_to_draft",
      "bunsho_initiate_cross_host_transfer",
      "bunsho_run_form_validation",
      "bunsho_archive_storage_backup",
      "bunsho_get_state",
      "bunsho_put_state",
    ],
  );
  assert.deepEqual(mod.screens.map((screen: any) => screen.id), ["app"]);
  const html = mod.screens[0].html();
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /globalThis\.__BUNSHO_MCP__=true/);
  assert.match(html, /bunsho_get_state/);
  assert.match(html, /bunsho_put_state/);
  assert.match(html, /文書/);
  assert.deepEqual(mod.call("list_bunsho_document", {}), { text: "0 件", structured: { BunshoDocument: [], count: 0 } });
  assert.equal(mod.call("get_state", {}).structured.revision, 0);
});

test("the ontology source contains no orphan object or action outside the descriptor", () => {
  assert.deepEqual(
    Object.keys(ontology.ontology.objectTypes).filter((name) => !name.startsWith("gov.") && !name.startsWith("oac.")).sort(),
    [...descriptor.catalog.objects].sort(),
  );
  assert.deepEqual(Object.keys(ontology.ontology.actionTypes).sort(), [...descriptor.catalog.actions].sort());
});
