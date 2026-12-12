import { defineConfig } from "vite-plus";

// Demo app: `vp dev demo` serves this root with live imports of ../src;
// `vp build demo` emits the static site into ../docs (GitHub Pages).
export default defineConfig({
  base: "./",
  server: {
    watch: {
      // Poll instead of inotify: the machine-wide watcher budget is easily
      // exhausted by the editor + other dev servers (ENOSPC).
      usePolling: true,
      interval: 300,
    },
  },
  build: {
    outDir: "../docs",
    emptyOutDir: true,
  },
});
