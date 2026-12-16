import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createRequire } from "node:module";
import { writeTestEvidence } from "../../scripts/playwright-evidence.mjs";

const require = createRequire(import.meta.url);
const Reporter = require("../support/playwright-evidence-reporter.mjs").default;

test("raw attachments require review even for synthetic runs", async () => {
  const rootDir = await mkdtemp(join(tmpdir(), "evidence-review-"));
  try {
    const trace = join(rootDir, "trace.zip");
    await writeFile(trace, "raw trace");
    const artifacts = await writeTestEvidence({
      rootDir, caseId: "E1", testRunId: "E1-pw-12345678-1234-4234-8234-123456789abc",
      title: "example", project: "ui", status: "passed", startedAt: "2026-12-16T10:00:00.000Z",
      endedAt: "2026-12-16T10:00:01.000Z", seedId: "e1-threshold", contractVersion: "1.0-demo",
      appCommit: "a".repeat(40), browser: "chromium test", executorVersion: "Playwright Test 1",
      businessRunIds: [], requestIds: [], networkSummary: [], errors: [],
      attachments: [{ name: "trace.zip", contentType: "application/zip", path: trace }],
    });
    const index = JSON.parse(await readFile(artifacts.evidenceIndexPath, "utf8"));
    const raw = index.find((entry: { kind: string }) => entry.kind === "browser_trace");
    assert.equal(raw.redaction_status, "review_required");
    assert.equal(raw.classification, "restricted");
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("reporter waits for evidence failures and fails the run", async () => {
  const rootDir = await mkdtemp(join(tmpdir(), "evidence-reporter-"));
  try {
    const reporter = new Reporter();
    reporter.rootDir = rootDir;
    const testCase = { title: "example", location: { file: join(rootDir, "tests/e1/example.api.spec.ts"), line: 1 },
      parent: { project: () => ({ name: "api", use: {} }) } };
    const result = { status: "passed", startTime: new Date(), duration: 1, errors: [],
      attachments: [{ name: "missing.zip", contentType: "application/zip", path: join(rootDir, "missing.zip") }] };
    reporter.onTestEnd(testCase, result);
    assert.equal((await reporter.onEnd())?.status, "failed");
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
