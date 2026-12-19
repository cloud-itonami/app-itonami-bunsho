import { render } from "@testing-library/react";
import { App } from "../../src/App.js";
import { createTestHost } from "../../src/awai-osdk/host.js";
import { createBunshoEngine, ME } from "../../src/runtime.js";

export function memoryStorage() {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value), map };
}

export function renderBunsho() {
  const storage = memoryStorage();
  const engine = createBunshoEngine({ storage });
  const host = createTestHost();
  const utils = render(<App client={engine.createClient()} engine={engine} host={host} me={ME} />);
  return { ...utils, engine, host, storage };
}
