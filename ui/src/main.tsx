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
const engine = createBunshoEngine({ storage: globalThis.localStorage });
createRoot(rootEl).render(
  <StrictMode>
    <App client={engine.createClient()} engine={engine} host={createHost()} me={ME} />
  </StrictMode>,
);
