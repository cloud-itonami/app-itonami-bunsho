import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const src = join(root, "src");
const screens = (readdirSync(src, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("awai-osdk") && !f.endsWith("stories.tsx"));
const read = (f: string) => readFileSync(join(src, f), "utf8");

describe("negative controls", () => {
  it.each(screens)("%s has no inline styles, HTML injection, blocking dialogs or network calls", (f) => {
    const code = read(f);
    expect(code).not.toMatch(/\bstyle=\{/);
    expect(code).not.toMatch(/dangerouslySetInnerHTML|\.innerHTML\s*=/);
    expect(code).not.toMatch(/\b(?:window\.)?(?:alert|confirm|prompt)\(/);
    expect(code).not.toMatch(/\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/);
  });

  it("index.html keeps the strict CSP", () => {
    const html = readFileSync(join(src, "index.html"), "utf8");
    expect(html).toContain("style-src 'self'");
    expect(html).toContain("connect-src ipc: http://ipc.localhost");
  });

  it("the Android app asks for no INTERNET permission", () => {
    const manifest = readFileSync(join(root, "src-tauri/gen/android/app/src/main/AndroidManifest.xml"), "utf8");
    expect(manifest).not.toContain("android.permission.INTERNET");
  });
});
