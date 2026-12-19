import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // One copy of the OSDK client for the app and the generated SDK in ../osdk/sdk.
    dedupe: ["react", "react-dom", "@osdk/client", "@osdk/api", "@osdk/react", "@osdk/react-components"],
    alias: {
      "@bunsho/osdk": resolve(import.meta.dirname, "../osdk/sdk/index.ts"),
      "@awai/ui/react": resolve(import.meta.dirname, "./vendor/awai-ui/react/index.js"),
    },
  },
  test: {
    environment: "happy-dom",
    globals: true,
    include: ["test/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["test/unit/setup.ts"],
    testTimeout: 60000,
    server: { deps: { inline: ["@osdk/react-components", /^@blueprintjs\//] } },
  },
});
