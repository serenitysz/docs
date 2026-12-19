import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { readFileSync } from "node:fs";
import { resources } from "./src/pages/docs/markdown";
import { findPage } from "./src/pages/docs/content";

const documents = resources();
const wantsMarkdown = (accept?: string) => accept?.includes("text/markdown") ?? false;
documents.set("/SKILL.md", readFileSync("skills/serenity/SKILL.md", "utf8"));

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  base: "/",
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    rollupOptions: isSsrBuild ? {} : {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', '@tanstack/react-query'],
          ui: [
            '@radix-ui/react-accordion',
            '@radix-ui/react-alert-dialog',
            '@radix-ui/react-aspect-ratio',
            '@radix-ui/react-avatar',
            '@radix-ui/react-checkbox',
            '@radix-ui/react-collapsible',
            '@radix-ui/react-context-menu',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-hover-card',
            '@radix-ui/react-label',
            '@radix-ui/react-menubar',
            '@radix-ui/react-navigation-menu',
            '@radix-ui/react-popover',
            '@radix-ui/react-progress',
            '@radix-ui/react-radio-group',
            '@radix-ui/react-scroll-area',
            '@radix-ui/react-select',
            '@radix-ui/react-separator',
            '@radix-ui/react-slider',
            '@radix-ui/react-slot',
            '@radix-ui/react-switch',
            '@radix-ui/react-tabs',
            '@radix-ui/react-toast',
            '@radix-ui/react-toggle',
            '@radix-ui/react-toggle-group',
            '@radix-ui/react-tooltip',
          ],
          utils: ['date-fns', 'clsx', 'tailwind-merge'],
        },
      },
    },
  },
  plugins: [
    react(), mode === "development" && componentTagger(),
    {
      name: "serenity-markdown",
      configurePreviewServer(server) {
        // Vite's SPA fallback otherwise serves the landing page for extensionless paths.
        server.middlewares.use((req, _res, next) => {
          const page = findPage(req.url?.split("?")[0] ?? "");
          // Mirrors middleware.ts: agents asking for Markdown get the .md twin.
          if (page) req.url = page.path + (wantsMarkdown(req.headers.accept) ? ".md" : "/index.html");
          next();
        });
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url?.split("?")[0] ?? "";
          const page = findPage(path);
          const url = page && wantsMarkdown(req.headers.accept) ? page.path + ".md" : path;
          const body = documents.get(url);
          if (!body) return next();
          res.setHeader("Content-Type", url.endsWith(".md") ? "text/markdown; charset=utf-8" : "text/plain; charset=utf-8");
          res.end(body);
        });
      },
      generateBundle() {
        if (!isSsrBuild) for (const [url, source] of documents) {
          this.emitFile({ type: "asset", fileName: url.slice(1), source });
        }
      },
    } satisfies Plugin,
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
