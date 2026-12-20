import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./awai-osdk/kit.css";
import "./styles/bunsho.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { createHost } from "./awai-osdk/host.js";
import { createBunshoEngine, ME } from "./runtime.js";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount point");
document.documentElement.classList.add("awai-ui");
const mcp = Boolean((globalThis as { __BUNSHO_MCP__?: boolean }).__BUNSHO_MCP__);
const mcpStorage = mcp ? {
  getItem: () => JSON.stringify({ schema: "awai.ontology-journal.v1", entries: [] }),
  setItem: () => {},
} : globalThis.localStorage;
const engine = createBunshoEngine({ storage: mcpStorage });
if (mcp) {
  type RpcResponse = { jsonrpc?: string; id?: string; method?: string; result?: unknown; error?: { message?: string } };
  const pending = new Map<string, (message: RpcResponse) => void>();
  let nextId = 1;
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    const message = event.data as RpcResponse;
    if (message?.jsonrpc === "2.0" && message.id && pending.has(message.id) && !message.method) {
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
  });
  const rpc = (method: string, params: Record<string, unknown>) => new Promise<RpcResponse>((resolve) => {
    const id = `view-${nextId++}`;
    pending.set(id, resolve);
    window.parent.postMessage({ jsonrpc: "2.0", id, method, params }, "*");
  });
  const tool = async (name: string, args: Record<string, unknown>) => {
    const response = await rpc("tools/call", { name, arguments: args });
    const result = response.result as { isError?: boolean; structuredContent?: unknown } | undefined;
    if (response.error || !result || result.isError) throw new Error(response.error?.message ?? "mcp-tool-failed");
    return result.structuredContent as { revision: number; data: Record<string, unknown[]> };
  };
  void (async () => {
    await rpc("ui/initialize", { appInfo: { name: "network.awai.bunsho", version: "1" }, appCapabilities: {} });
    const first = await tool("bunsho_get_state", {});
    const rows = (first.data ?? {}) as Record<string, Array<Record<string, unknown>>>;
    const replay = (action: string, rowsForAction: Array<Record<string, unknown>>) => {
      const ordered = [...rowsForAction].sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")));
      ordered.forEach((row) => engine.execute(action, row, new Date(String(row.updatedAt ?? row.createdAt ?? Date.now()))));
    };
    let revision = Number(first.revision ?? 0);
    for (const [objectName, action] of [
      ["BunshoDocument", "create-bunsho-document"],
      ["CrossHostSession", "initiate-cross-host-transfer"],
      ["KotobaSform", "run-form-validation"],
      ["TransactionalStorage", "archive-storage-backup"],
    ] as const) {
      replay(action, rows[objectName] ?? []);
    }
    const save = async () => {
      const data = Object.fromEntries(["BunshoDocument", "DocumentGateway", "TransactionalStorage", "KotobaSform", "CrossHostSession", "ValidationEvidence"].map((objectName) => [objectName, engine.view.list(objectName)]));
      const saved = await tool("bunsho_put_state", { expectedRevision: revision, data });
      revision = saved.revision;
    };
    const originalExecute = engine.execute.bind(engine);
    engine.execute = ((action: string, params: Record<string, unknown>, now?: Date) => {
      const result = originalExecute(action, params, now);
      if (result.ok) void save().catch(() => {});
      return result;
    }) as typeof engine.execute;
  })().catch(() => {});
}
createRoot(rootEl).render(
  <StrictMode>
    <App client={engine.createClient()} engine={engine} host={createHost()} me={ME} />
  </StrictMode>,
);
