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
