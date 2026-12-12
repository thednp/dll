# @thednp/dll

## Overview

Double Lazy Load for Images, Videos and Background Images.

- Published on GitHub: yes (has .git)
- Default branch: `master`
- Entry: `src/index.ts` → `dist/index.js` (IIFE browser bundle), `dist/index.mjs` (ESM), `dist/index.d.mts`. ESM-only: no CJS build or `require` export.

## Project Map

- `src/dataSRC.ts`
- `src/getMediaElements.ts`
- `src/index.ts`
- `src/loadMedia.ts`
- `src/types.ts`
- `src/utils.ts`
- `src/version.ts`
- `test/dll.test.ts`: happy-dom test suite. Probe `load`/`loadstart` events are dispatched manually on elements captured via a `document.createElement` spy (happy-dom never fires `load` itself).
- `vite.config.ts`: Vite+ build, check, test, and staged-file configuration (single config; no separate vitest/tsdown config).
- `dist/`: generated bundles; never edit by hand.

## Commands

| Task                       | Command          |
| -------------------------- | ---------------- |
| Install deps               | `vp install`     |
| Format + lint + type check | `vp check`       |
| Auto-fix                   | `vp check --fix` |
| Test (happy-dom)           | `vp test`        |
| Build                      | `vp pack`        |

## Conventions

- Import test APIs from `vite-plus/test`. Vitest is provided by Vite+; do not add direct `vitest`, `@vitest/ui`, `vite`, `vite-plugin-dts`, or `vite-plugin-strip-comments` dependencies.
- Keep relative source imports with their `.ts` extensions.
- Do not reintroduce Deno tooling (`deno fmt`/`deno lint`, `denoland/setup-deno`).
- Preserve the public API and package exports unless a change is explicitly approved.
- No `istanbul ignore` comments in `src/`: reach branches with tests or restructure the code (see `loadMedia`/`getMediaElements`).

## Testing

Tests run in happy-dom (`environment: "happy-dom"` in `vite.config.ts`), which never fires `load` for images. `loadMedia` preloads through a detached probe element from `document.createElement` and swaps the real `src` in on its `load` event — so tests capture probes with a `createElement` spy and dispatch `load`/`loadstart` on them manually. Follow that pattern (`captureCreatedElements` in `test/dll.test.ts`) instead of waiting for real load events. The suite maintains 100% coverage of `src/`; keep it there when adding code.

## Publish Check

- [ ] No `istanbul ignore` comments in `dist/`.
- [ ] `vp check`, `vp test`, `vp pack` pass.
- [ ] Version bumped in `package.json` and `CHANGELOG.md` updated.
- [ ] CI uses `voidzero-dev/setup-vp` with `vp check` / `vp pack` / `vp test`; no Deno steps.
- [ ] Install docs list, in order: `npm install`, `pnpm add`, `bun add`, `vp add`.
- [ ] Banner only on the IIFE/UMD bundle in `vite.config.ts` `pack` options.
