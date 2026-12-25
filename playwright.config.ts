import { defineConfig } from "@playwright/test";

const url = "http://localhost:4183";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  outputDir: "tests/.results",
  reporter: "list",
  use: { baseURL: url, colorScheme: "light", locale: "en-GB" },
  webServer: { command: "pnpm run assets && vp build && vp preview --port 4183 --strictPort", url },
});
