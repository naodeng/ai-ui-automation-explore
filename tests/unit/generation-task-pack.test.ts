import assert from "node:assert/strict";
import { test } from "node:test";
import { loadGenerationTask } from "../../experiments/exp-01-test-generation/task-pack.mjs";

test("generation packets bind each task to its approved rule and fixed seed", async () => {
  for (const [caseId, ruleId, seed] of [
    ["E1", "E1-R01", "e1-threshold"],
    ["M1", "M1-R02", "m1-gold-to-silver"],
    ["S1", "S1-R01", "s1-100-stock"],
  ]) {
    const packet = await loadGenerationTask(caseId);
    assert.equal(packet.case_id, caseId);
    assert.equal(packet.rule_id, ruleId);
    assert.equal(packet.seed_id, seed);
    assert.equal(packet.contract_version, "1.0-demo");
    assert.match(packet.entry_url, /^http:\/\/127\.0\.0\.1:\d+\//);
    assert.ok(packet.acceptance.length > 0);
    assert.ok(packet.oracle.length > 0);
  }
});

test("generation packets expose only participant inputs and reject arbitrary paths", async () => {
  const packet = await loadGenerationTask("E1");
  assert.deepEqual(Object.keys(packet).sort(), [
    "acceptance", "brief", "case_id", "clock", "contract_version", "entry_url", "oracle", "rule", "rule_id", "seed_id",
  ]);
  assert.equal(packet.rule.id, "E1-R01");
  assert.doesNotMatch(JSON.stringify(packet), /reference\.spec|tests\/e1|faults_detected|approval_ref/);
  await assert.rejects(loadGenerationTask("../E1"), /Unknown generation task/);
});

test("E1 task points to the served checkout entry page", async () => {
  assert.equal((await loadGenerationTask("E1")).entry_url, "http://127.0.0.1:4179/");
});
