import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4180";

export default defineConfig({
  testDir: "./tests/p4",
  outputDir: "test-results/p4-m1-r02-visual",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [
    ["list"],
    ["@midscene/web/playwright-reporter", { type: "separate", outputFormat: "single-html" }],
  ],
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "p4-m1-r02-visual", testMatch: "**/m1-r02-visual.spec.ts" }],
  webServer: {
    command: "npm run dev:m1",
    url: `${baseURL}/health`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
