import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCiEvidenceSummary } from "../../scripts/evaluation/export-ci-evidence.mjs";
import { createCiFixture } from "../support/ci-evidence-fixture.ts";

test("CI summaries exclude records from other sessions", async () => {
  const fixture = await createCiFixture();
  try {
    const summary = await buildCiEvidenceSummary(fixture.root, "other-session");
    assert.equal(summary.runs.length, 0);
    await assert.rejects(buildCiEvidenceSummary(fixture.root, "other-session", true), /incomplete/i);
  } finally { await fixture.cleanup(); }
});
