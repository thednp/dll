import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import pkg from "./package.json" with { type: "JSON" };

const NAME = "DLL";

const year = new Date().getFullYear();
const miniBanner = `/*! DLL $package v${pkg.version} | ${pkg.author} © ${year} | ${pkg.license}-License */`;

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["dist/**", "coverage/**", "experiments/**", "docs/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    ignorePatterns: ["dist/**", "coverage/**", "experiments/**", "docs/**"],
    options: { typeAware: true, typeCheck: true },
  },
  server: {
    watch: {
      // The docs dev server (`vp dev docs`) polls instead of using inotify:
      // the shared watcher budget on this machine is easily exhausted by the
      // editor + other dev servers (ENOSPC), and the docs tree is tiny.
      usePolling: true,
      interval: 300,
    },
  },
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    clearMocks: false,
    environment: "happy-dom",
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*"],
    },
  },
  base: "./",
  resolve: {
    alias: {
      "~": resolve(__dirname, "src"),
    },
  },
  pack: [
    {
      // IIFE (banner only on this format)
      format: "iife",
      banner: miniBanner.replace("$package", "IIFE"),
      entry: resolve(__dirname, "src/index.ts"),
      deps: {
        // The browser bundle must be self-contained: bundle runtime deps
        // instead of expecting a `_thednp_shorty` global from the page.
        // (ESM/CJS entries keep `@thednp/shorty` external for npm consumers.)
        alwaysBundle: ["@thednp/shorty"],
      },
      outputOptions: {
        codeSplitting: false,
        entryFileNames: "index.js",
        comments: false,
        globals: {
          [pkg.name]: NAME,
        },
      },
      platform: "browser",
      target: "esnext",
      sourcemap: true,
      minify: true,
      globalName: NAME,
    },
    // ESM
    {
      format: "esm",
      platform: "neutral",
      entry: resolve(__dirname, "src/index.ts"),
      target: "esnext",
      sourcemap: true,
      dts: {
        sourcemap: true,
        sideEffects: false,
      },
      outExtensions: () => ({ js: ".mjs", dts: ".d.mts" }),
      outputOptions: {
        codeSplitting: false,
        comments: { legal: true, annotation: true, jsdoc: true },
        globals: {
          [pkg.name]: NAME,
        },
      },
    },
    // CJS
    {
      format: "cjs",
      platform: "node",
      entry: resolve(__dirname, "src/index.ts"),
      target: "esnext",
      sourcemap: true,
      dts: {
        sourcemap: true,
        sideEffects: false,
      },
      outExtensions: () => ({ js: ".cjs", dts: ".d.cts" }),
      outputOptions: {
        codeSplitting: false,
        comments: { legal: true, annotation: true, jsdoc: true },
        globals: {
          [pkg.name]: NAME,
        },
      },
    },
  ],
});
