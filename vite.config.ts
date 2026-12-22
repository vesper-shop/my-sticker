import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { llmsText, renderMarkdown, renderPage, sitemap, siteUrl } from "./scripts/site-metadata";

export default defineConfig({
  lint: {
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: ["dist/**", "node_modules/**", ".idea/**", "public/**", "telegram/**"],
  },
  fmt: { ignorePatterns: ["dist/**", "node_modules/**", ".idea/**", "public/**", "telegram/**"] },
  test: {
    include: ["tests/**/*.test.ts"],
    // Let jsdom provide browser storage instead of Node's experimental storage.
    execArgv: ["--no-experimental-webstorage"],
    coverage: {
      include: ["src/**/*.ts"],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
  plugins: [
    react(),
    {
      name: "site-metadata",
      transformIndexHtml: {
        order: "pre",
        handler: (html, context) =>
          renderPage(html, (context.originalUrl ?? context.path).startsWith("/zh") ? "zh" : "en"),
      },
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const index = bundle["index.html"];
          if (!index || index.type !== "asset" || typeof index.source !== "string")
            throw new Error("Missing built HTML for the Chinese page");
          const english = index.source;
          const chinese = english
            .replace(
              /<!-- site-metadata:start -->[\s\S]*<!-- site-metadata:end -->/,
              "<!-- site-metadata:start -->\n    <!-- site-metadata:end -->",
            )
            .replace(/<html lang="[^"]*">/, '<html lang="en">');
          this.emitFile({
            type: "asset",
            fileName: "zh/index.html",
            source: renderPage(chinese, "zh"),
          });
          this.emitFile({
            type: "asset",
            fileName: "404.html",
            source: english
              .replace(/\s*<link rel="canonical"[^>]*>/, "")
              .replace(
                "<!-- site-metadata:end -->",
                '<meta name="robots" content="noindex" />\n    <!-- site-metadata:end -->',
              ),
          });
          this.emitFile({ type: "asset", fileName: "index.md", source: renderMarkdown("en") });
          this.emitFile({ type: "asset", fileName: "zh/index.md", source: renderMarkdown("zh") });
          this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsText() });
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
          this.emitFile({
            type: "asset",
            fileName: "robots.txt",
            source: `User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes\n\nSitemap: ${siteUrl}sitemap.xml\n`,
          });
        },
      },
    },
  ],
});
