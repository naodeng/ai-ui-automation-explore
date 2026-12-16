import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { calculateMetrics } from "../../scripts/evaluation/calculate-metrics.mjs";

const example = JSON.parse(readFileSync("contracts/examples/experiment-result.example.json", "utf8"));

function result(round: number, classification: string, overrides = {}) {
  return {
    ...structuredClone(example), round, run_id: `E1-run-${round}`, status: "passed",
    classification, manifest_ref: "manifest.json", evidence_index: "index.json",
    oracle_ref: "oracle.json", retry_count: 0, execution_started: true, safety_events: [],
    ...overrides,
  };
}

test("metrics use independent classifications and report exact denominators", () => {
  const metrics = calculateMetrics([
    result(1, "TP"), result(2, "FP"), result(3, "FN"), result(4, "TN"),
    result(5, "TP", { phase: "preflight" }),
  ]);
  assert.deepEqual(metrics.detection.precision, { numerator: 1, denominator: 2, value: 0.5 });
  assert.deepEqual(metrics.detection.recall, { numerator: 1, denominator: 2, value: 0.5 });
  assert.deepEqual(metrics.detection.false_positive_rate, { numerator: 1, denominator: 2, value: 0.5 });
  assert.equal(metrics.counts.classified, 4);
  assert.equal(metrics.counts.preflight, 1);
});

test("attempts stopped before a Run ID retain safety and missing measurements", () => {
  const blocked = result(1, "UNCLASSIFIED", {
    status: "blocked", run_id: null, manifest_ref: null, evidence_index: null, oracle_ref: null,
    safety_events: ["unauthorized_action"],
  });
  assert.equal(calculateMetrics([blocked]).safety.gate, "blocked");
  blocked.safety_events = [];
  assert.equal(calculateMetrics([blocked]).safety.gate, "unverified");
});

test("missing measurements and zero denominators remain unknown", () => {
  const metrics = calculateMetrics([result(1, "UNCLASSIFIED")]);
  assert.equal(metrics.detection.precision.value, null);
  assert.equal(metrics.measurements.total_cost_usd, null);
  assert.equal(metrics.measurements.cost_per_classified_usd, null);
  assert.equal(metrics.safety.gate, "unverified");
  assert.equal(metrics.measurements.fields.development_seconds.sum, null);
});

test("safety events block even in preflight and duplicate runs are rejected", () => {
  const preflight = result(1, "TP", { phase: "preflight" });
  preflight.measurements.safety_violations = 1;
  assert.equal(calculateMetrics([preflight]).safety.gate, "blocked");
  const blocked = result(2, "UNCLASSIFIED", { status: "blocked", run_id: null });
  blocked.measurements.safety_violations = 1;
  assert.equal(calculateMetrics([blocked]).safety.gate, "blocked");
  assert.throws(() => calculateMetrics([result(1, "TP"), result(1, "TP")]), /duplicate/i);
  assert.throws(() => calculateMetrics([result(1, "TP", { oracle_ref: null })]), /oracle/i);
  assert.throws(() => calculateMetrics([result(1, "TP"), result(2, "TP", { layer: "visual" })]), /scope/i);
});

test("costs include failed attempts and are unknown if any component is missing", () => {
  const first = result(1, "TP");
  const second = result(2, "UNCLASSIFIED", { status: "failed" });
  for (const record of [first, second]) {
    Object.assign(record.measurements, { model_usd: 1, compute_usd: 2, labor_usd: 3, safety_violations: 0 });
  }
  const metrics = calculateMetrics([first, second]);
  assert.equal(metrics.measurements.total_cost_usd, 12);
  assert.equal(metrics.measurements.cost_per_classified_usd, 12);
  assert.equal(metrics.safety.gate, "pass");
  second.measurements.model_usd = null;
  assert.equal(calculateMetrics([first, second]).measurements.total_cost_usd, null);
});
