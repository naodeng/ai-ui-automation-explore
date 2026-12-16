import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

const results = fileURLToPath(new URL("../../test-results/exp-02-ui/", import.meta.url));
export default defineConfig({
  testDir: "./controls",
  outputDir: `${results}artifacts`,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: `${results}results.json` }]],
  use: { browserName: "chromium", trace: "retain-on-failure" },
});
