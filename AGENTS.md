# @thednp/dll

## Overview

Double Lazy Load for Images, Videos and Background Images.

- Published on GitHub: yes (has .git)
- Default branch: `master`
- Entry: `src/index.ts` → `dist/index.js` (IIFE/UMD), `dist/index.mjs` (ESM), `dist/index.cjs` (CJS), `dist/index.d.mts` / `dist/index.d.cts`

## Project Map

- `src/dataSRC.ts`
- `src/getMediaElements.ts`
- `src/index.ts`
- `src/loadMedia.ts`
- `src/types.ts`
- `src/utils.ts`
- `src/version.ts`
- `vite.config.ts`: Vite+ build, check, test, and staged-file configuration (single config; no separate vitest/tsdown config).
- `dist/`: generated bundles; never edit by hand.

## Commands

| Task                       | Command          |
| -------------------------- | ---------------- |
| Install deps               | `vp install`     |
| Format + lint + type check | `vp check`       |
| Auto-fix                   | `vp check --fix` |
| Build                      | `vp pack`        |

## Conventions

- Import test APIs from `vite-plus/test`. Vitest is provided by Vite+; do not add direct `vitest`, `@vitest/ui`, `vite`, `vite-plugin-dts`, or `vite-plugin-strip-comments` dependencies.
- Keep relative source imports with their `.ts` extensions.
- Do not reintroduce Deno tooling (`deno fmt`/`deno lint`, `denoland/setup-deno`).
- Preserve the public API and package exports unless a change is explicitly approved.

## Publish Check

- [ ] No `istanbul ignore` comments in `dist/` (stripCoverageDirectives plugin in `vite.config.ts` handles build-time stripping).
- [ ] `vp check`, `vp pack` pass. No test suite yet — add one before claiming coverage.
- [ ] Version bumped in `package.json` and `CHANGELOG.md` updated.
- [ ] CI uses `voidzero-dev/setup-vp` with `vp check` / `vp pack`; no Deno steps.
- [ ] Install docs list, in order: `npm install`, `pnpm add`, `bun add`, `vp add`.
- [ ] Banner only on the IIFE/UMD bundle in `vite.config.ts` `pack` options.
