import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4179";

export default defineConfig({
  testDir: "./tests/p4",
  outputDir: "test-results/p4-e1-visual",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [
    ["list"],
    ["@midscene/web/playwright-reporter", { type: "separate", outputFormat: "single-html" }],
  ],
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "p4-e1-visual", testMatch: "**/*-visual.spec.ts" }],
  webServer: {
    command: "node scripts/start-e1-demo.mjs --test-mode",
    url: `${baseURL}/health`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
