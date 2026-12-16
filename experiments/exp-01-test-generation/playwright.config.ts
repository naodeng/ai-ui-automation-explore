import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const resultRoot = fileURLToPath(new URL("../../test-results/exp-01-control/", import.meta.url));
const services = [
  { name: "E1", port: 4179, command: "node scripts/start-e1-demo.mjs --test-mode" },
  { name: "M1", port: 4180, command: "node scripts/start-m1-demo.mjs" },
  { name: "S1", port: 4181, command: "node scripts/start-s1-demo.mjs" },
];

export default defineConfig({
  testDir: "./controls",
  outputDir: `${resultRoot}artifacts`,
  workers: 3,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: `${resultRoot}results.json` }]],
  projects: services.map(({ name, port }) => ({
    name,
    testMatch: `**/${name.toLowerCase()}.spec.ts`,
    use: { baseURL: `http://127.0.0.1:${port}` },
  })),
  webServer: services.map(({ port, command }) => ({
    command,
    cwd: root,
    url: `http://127.0.0.1:${port}/health`,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
    timeout: 30_000,
  })),
});
