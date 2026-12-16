import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { buildCiEvidenceSummary } from "../../scripts/evaluation/export-ci-evidence.mjs";
import { createCiFixture, readJson, writeJson, sessionId, runId } from "../support/ci-evidence-fixture.ts";

const runDir = `test-results/p3-evidence/E1/${runId}`;

test("CI exports validated fields without extra location metadata", async () => {
  const fixture = await createCiFixture();
  try {
    const path = `${runDir}/test-result.json`;
    const result = await readJson(fixture.root, path);
    result.location.secret = "secret-location-value";
    await writeJson(fixture.root, path, result);
    const index = await readJson(fixture.root, `${runDir}/evidence-index.json`);
    const { createHash } = await import("node:crypto");
    const { readFile } = await import("node:fs/promises");
    index[0].sha256 = createHash("sha256").update(await readFile(join(fixture.root, path))).digest("hex");
    await writeJson(fixture.root, `${runDir}/evidence-index.json`, index);
    const summary = await buildCiEvidenceSummary(fixture.root, sessionId);
    assert.deepEqual(summary.runs[0].location, { file: "tests/e1/example.api.spec.ts", line: 10 });
    assert.doesNotMatch(JSON.stringify(summary), /secret-/);
  } finally { await fixture.cleanup(); }
});

test("CI requires the independently recorded baseline inventory", async () => {
  const fixture = await createCiFixture(true);
  try {
    assert.equal((await buildCiEvidenceSummary(fixture.root, sessionId, true)).complete, true);
    await writeJson(fixture.root, "fixtures/baseline-tests.json", [...fixture.inventory,
      { case_id: "E1", project: "api", test_id: "aaaaaaaaaaaaaaaaaaaa-bbbbbbbbbbbbbbbbbbbb",
        rule_ids: [], file: "tests/e1/missing.api.spec.ts" }]);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId, true), /incomplete/i);
  } finally { await fixture.cleanup(); }
});

test("CI rejects a missing or modified indexed artifact", async () => {
  const fixture = await createCiFixture(true);
  try {
    await writeFile(join(fixture.root, runDir, "oracle.json"), "{}");
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId, true), /hash|evidence/i);
  } finally { await fixture.cleanup(); }
});

test("CI requires an independently correlated Oracle for every covered rule", async () => {
  const fixture = await createCiFixture(true);
  try {
    const path = `${runDir}/evidence-index.json`;
    const index = await readJson(fixture.root, path);
    await writeJson(fixture.root, path, index.filter((entry: { kind: string }) => entry.kind !== "oracle_response"));
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId, true), /oracle|incomplete/i);
  } finally { await fixture.cleanup(); }
});

test("CI rejects evidence from a different run or outside its directory", async () => {
  const fixture = await createCiFixture();
  try {
    const path = `${runDir}/evidence-index.json`;
    const index = await readJson(fixture.root, path);
    index[0].run_id = "other-run";
    await writeJson(fixture.root, path, index);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId), /evidence/i);
  } finally { await fixture.cleanup(); }
});

test("CI rejects unvalidated commit metadata", async () => {
  const fixture = await createCiFixture();
  try {
    const path = `${runDir}/manifest.json`;
    const manifest = await readJson(fixture.root, path);
    manifest.app_commit = "secret-commit-value";
    await writeJson(fixture.root, path, manifest);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId), /metadata/i);
  } finally { await fixture.cleanup(); }
});

test("CI rejects arbitrary test identifiers and locations outside the case", async () => {
  const fixture = await createCiFixture();
  try {
    const sessionPath = `test-results/p3-evidence-sessions/${sessionId}/E1-api.json`;
    const session = await readJson(fixture.root, sessionPath);
    const valid = structuredClone(session);
    session[0].test_id = "secret-identifier";
    await writeJson(fixture.root, sessionPath, session);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId), /test/i);
    await writeJson(fixture.root, sessionPath, valid);
    const path = `${runDir}/test-result.json`;
    const result = await readJson(fixture.root, path);
    result.location.file = "../secret";
    await writeJson(fixture.root, path, result);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId), /location|baseline/i);
  } finally { await fixture.cleanup(); }
});

test("CI does not count an unrelated Oracle as rule coverage", async () => {
  const fixture = await createCiFixture(true);
  try {
    const path = `${runDir}/oracle.json`;
    await writeJson(fixture.root, path, { business_run_id: "E1-business",
      response: { case_id: "E1", seed_id: "e1-threshold", run_id: "E1-business", unrelated: true } });
    const indexPath = `${runDir}/evidence-index.json`;
    const index = await readJson(fixture.root, indexPath);
    const { createHash } = await import("node:crypto");
    const { readFile } = await import("node:fs/promises");
    index.find((entry: { kind: string }) => entry.kind === "oracle_response").sha256 =
      createHash("sha256").update(await readFile(join(fixture.root, path))).digest("hex");
    await writeJson(fixture.root, indexPath, index);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, sessionId, true), /incomplete/i);
  } finally { await fixture.cleanup(); }
});
