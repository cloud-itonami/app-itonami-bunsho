# 文書 (app-itonami-bunsho) — React frame and OSDK screens

The document frame, list, detail, and save flow is a React screen on the app's generated OSDK client. The app uses the Phase 0 template shape: one Vite entry point, `OsdkProvider`, `OsdkThemeProvider`, `@osdk/react` hooks, `@osdk/react-components` primitives, and the `@awai/ui/react` adapter. The existing Kotoba editor remains the document body.

## Screens and states

- The Bunsho workspace reads `BunshoDocument` objects with `useOsdkObjects`; it never constructs a second client inside a component and never hand-writes `fetch`.
- The detail/edit surface uses `@osdk/react-components` `Dialog`/`ActionButton` and `@awai/ui/react` `Field`/`Button`/`Card`/`Navigation`.
- Loading, empty, denied, error, stale, and unknown are distinct states. Unconfirmed states do not render zero as a substitute for a value.
- Stories live beside the components in `src/*.stories.tsx` for the single awai-os Storybook glob. Every story covers Light and Dark across the six states.
- Actions go through `useAction`, which runs `VALIDATE_ONLY` first and only applies the same parameters after a `VALID` receipt. The save action runs only inside a browser-action handler admitted by the canonical `kotoba-client-runtime` broker.
- The Android host compiles `packages/awai-system-bars/android` and calls `SystemBars.applyForUiMode` on creation and configuration changes. `App.tsx` applies `bind_native` once at the application root.

## Preserved editor and host contract

The `.kotoba` editor sources under `src/moji/`, the browser build inputs, and the shared office Android host pin in `android/office-host.rev` remain unchanged. The current React frame keeps the editor source contract; `src/moji/**` and `aiueos/docs_index.kotoba` are retained because the Kotoba browser build stages them and the editor tests read them.

## Develop and test

```console
pnpm install
pnpm test
pnpm run typecheck
pnpm run build
```

The Android build uses the existing Tauri v3 host:

```console
pnpm run build:android:vm
```
