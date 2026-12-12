# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
