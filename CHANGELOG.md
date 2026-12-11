# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.12] - 2026-12-11

### Changed

- Migrated to Vite+ (`vp`) as the unified toolchain; consolidated build, test, lint, and format configuration into a single `vite.config.ts` (`vp pack`).
- Updated GitHub workflows to install Vite+ via `voidzero-dev/setup-vp` and run `vp check` / `vp pack`.
- Updated dependencies via the Vite+ catalog in `pnpm-workspace.yaml`.

### Removed

- Removed Deno tooling (`deno fmt` / `deno lint`), replaced by `vp fmt` / `vp lint`.
- Removed direct `vite` / `vitest` / `@vitest/ui` / `vite-plugin-dts` dependencies; Vitest and packaging are provided by Vite+.
- Renamed `dist/` outputs to `index.js` / `index.mjs` / `index.cjs` / `index.d.mts` / `index.d.cts`.
