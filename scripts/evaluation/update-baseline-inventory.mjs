import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Listing uses Playwright's own test identities without starting demo servers.
const root = fileURLToPath(new URL("../../", import.meta.url));
const reporter = fileURLToPath(new URL("../../tests/support/baseline-inventory-reporter.mjs", import.meta.url));
const cli = resolve(root, "node_modules/@playwright/test/cli.js");
const mode = process.argv[2] ?? "--check";
if (!["--check", "--write"].includes(mode) || process.argv.length > 3) throw new Error("Use --check or --write");
const entries = [];
for (const config of [null, "playwright.m1.config.ts", "playwright.s1.config.ts"]) {
  const args = [cli, "test", "--list", `--reporter=${reporter}`];
  if (config) args.push(`--config=${config}`);
  const output = execFileSync(process.execPath, args, { cwd: root, encoding: "utf8", env: { ...process.env, FORCE_COLOR: "0" } });
  entries.push(...JSON.parse(output));
}
entries.sort((a, b) => a.case_id.localeCompare(b.case_id) || a.project.localeCompare(b.project) || a.test_id.localeCompare(b.test_id));
if (!entries.length || new Set(entries.map((entry) => entry.test_id)).size !== entries.length) throw new Error("Invalid baseline inventory");
const path = resolve(root, "fixtures/baseline-tests.json");
const content = JSON.stringify(entries, null, 2) + "\n";
if (mode === "--write") {
  writeFileSync(path, content);
  console.log(`Wrote ${entries.length} baseline tests`);
} else {
  if (readFileSync(path, "utf8") !== content) throw new Error("Baseline inventory differs. Review tests before running --write.");
  console.log(`Baseline inventory matches ${entries.length} tests`);
}
