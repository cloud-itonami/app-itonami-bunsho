import type { Client } from "@osdk/client";
import { OsdkProvider } from "@osdk/react";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import { bind_native } from "@awai/ui/react";
import { useEffect } from "react";
import { BunshoScreen } from "./BunshoScreen.js";
import type { AwaiHost } from "./awai-osdk/host.js";
import { AwaiProvider } from "./awai-osdk/osdk.js";
import type { LocalOntologyEngine } from "./awai-osdk/engine.js";

export interface AppProps {
  client: Client;
  engine: LocalOntologyEngine;
  host: AwaiHost;
  me: string;
}

export function App({ client, engine, host, me }: AppProps) {
  useEffect(() => bind_native(document.documentElement), []);
  return (
    <OsdkThemeProvider defaultTheme="system">
      <OsdkProvider client={client}>
        <AwaiProvider client={client} engine={engine} host={host} me={me}>
          <BunshoScreen />
        </AwaiProvider>
      </OsdkProvider>
    </OsdkThemeProvider>
  );
}
