# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-12

### Added

- Test suite (`test/dll.test.ts`) running on happy-dom via `vp test`, with
  Istanbul coverage configured in `vite.config.ts`. happy-dom never fires
  `load` for probe images, so tests capture the detached probe elements
  `loadMedia` creates and dispatch `load`/`loadstart` manually.

### Fixed

- `loadMedia` probe failures no longer hang callers: if the preload probe
  fires `error` (404/network), the placeholder and `data-src` stay in place
  for a later retry, but the completion callback still fires. Detached
  `<video>` probes also get an explicit `load()` call so resource selection
  runs in browsers that don't start fetching on append alone.
- `getMediaElements` empty-match handling: Shorty's `querySelectorAll`
  returns an empty (truthy) list instead of `null`, which made the
  self-element and document-wide fallback branches unreachable. Matches are
  now normalized by length, restoring the intended behavior (a target with
  no `data-src` matches anywhere in the document loads those elements).
- IIFE browser bundle is self-contained and callable again: with the Vite+
  migration it externalized `@thednp/shorty` as a guessed `_thednp_shorty`
  global, so `window.DLL` was undefined in browsers (the demo loaded
  nothing). Runtime deps were bundled for that build; after vendoring (next
  section) there are none left to bundle.

### Changed

- Vendored the subset of `@thednp/shorty` DLL uses into `src/dom.ts` and
  dropped the runtime dependency entirely — importing DLL no longer touches
  `document` at module load (SSR-safe to import; calling it still needs a DOM).
- Demo rebuilt as a Vite app in `demo/` (`vp dev demo` serves it with live
  `src/` imports; `vp build demo` emits the static site into `docs/`).
  Sample videos are now self-hosted under `demo/public/assets/video/`
  instead of hotlinked.
- Docs dev server polls (`server.watch.usePolling`) instead of inotify,
  avoiding `ENOSPC` watcher errors on machines with an exhausted watcher
  budget.

### Removed

- **Breaking:** CommonJS support. The `dist/index.cjs` bundle (and its
  `.d.cts` declarations) and the `require` export condition are gone; the
  package is now ESM-only (`dist/index.mjs`) plus the self-contained IIFE
  browser bundle (`dist/index.js`).

## [1.0.12] - 2026-12-11

### Changed

- Migrated to Vite+ (`vp`) as the unified toolchain; consolidated build, test, lint, and format configuration into a single `vite.config.ts` (`vp pack`).
- Updated GitHub workflows to install Vite+ via `voidzero-dev/setup-vp` and run `vp check` / `vp pack`.
- Updated dependencies via the Vite+ catalog in `pnpm-workspace.yaml`.

### Removed

- Removed Deno tooling (`deno fmt` / `deno lint`), replaced by `vp fmt` / `vp lint`.
- Removed direct `vite` / `vitest` / `@vitest/ui` / `vite-plugin-dts` dependencies; Vitest and packaging are provided by Vite+.
- Renamed `dist/` outputs to `index.js` / `index.mjs` / `index.cjs` / `index.d.mts` / `index.d.cts`.
