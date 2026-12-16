import assert from "node:assert/strict";
import { test } from "node:test";
import { loadExperimentSample, renderExperimentSample } from "../../scripts/evaluation/load-sample.mjs";

test("candidate samples reset to independent snapshots", async () => {
  const first = await loadExperimentSample("E1-F02");
  assert.equal(first.definition.category, "visual");
  assert.equal(first.observation.occluded, true);
  first.observation.occluded = false;
  const reset = await loadExperimentSample("E1-F02");
  assert.equal(reset.observation.occluded, true);
  await assert.rejects(loadExperimentSample("../E1-F03"));
});

test("rendering exposes only the observation and escapes display text", async () => {
  const sample = await loadExperimentSample("M1-F04");
  sample.observation.display = '<script>alert("x")</script>';
  const html = renderExperimentSample(sample.observation);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /truth_ref|expected_by_layer/);
});
