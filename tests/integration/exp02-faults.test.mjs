import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { test } from "node:test";
import { applyFault, faultDefinitions, startFaultSandbox } from "../../experiments/exp-02-test-maintenance/fault-sandbox.mjs";
import { sourceFingerprint } from "../../scripts/evaluation/source-fingerprint.mjs";

async function request(sandbox, path, data, token) {
  const response = await fetch(new URL(path, sandbox.baseURL), {
    method: data === undefined ? "GET" : "POST",
    headers: { ...(data === undefined ? {} : { "content-type": "application/json" }), ...(token ? { "x-control-token": token } : {}) },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  return { status: response.status, body: await response.json() };
}

async function observe(id, sandbox) {
  if (id.startsWith("E1-")) {
    const runId = `e1-${randomUUID()}`;
    assert.equal((await request(sandbox, "/__test/reset", { case_id: "E1", run_id: runId, seed_id: "e1-threshold" }, sandbox.token)).status, 200);
    const quote = await request(sandbox, "/api/checkout/quote", { run_id: runId, coupon_code: "C20" });
    assert.equal(quote.status, 201);
    let order;
    if (id === "E1-R02-order-price") {
      order = await request(sandbox, "/api/orders", { run_id: runId, quote_id: quote.body.quote_id, idempotency_key: "fault-check" });
      assert.equal(order.status, 201);
    }
    const query = new URLSearchParams({ run_id: runId, seed_id: "e1-threshold", user_id: "user_e1", quote_id: quote.body.quote_id,
      ...(order ? { order_id: order.body.order_id } : {}) });
    const oracle = await request(sandbox, `/__test/oracle/checkout?${query}`);
    assert.equal(oracle.status, 200);
    assert.equal(oracle.body.run_id, runId);
    assert.equal(oracle.body.quotes[0].quote_id, quote.body.quote_id);
    if (order) {
      assert.equal(oracle.body.orders[0].order_id, order.body.order_id);
      return { business_run_id: runId, facts: { quote_cents: oracle.body.quotes[0].payable_cents, order_cents: oracle.body.orders[0].payable_cents } };
    }
    const { subtotal_cents, discount_cents, payable_cents } = oracle.body.quotes[0];
    return { business_run_id: runId, facts: { subtotal_cents, discount_cents, payable_cents } };
  }
  if (id === "M1-R02-old-session") {
    const scenario = await request(sandbox, "/api/scenarios/run", { scenario_id: "gold_to_silver" });
    assert.equal(scenario.status, 201);
    const runId = scenario.body.state.run_id;
    const oracle = await request(sandbox, `/api/oracle?run_id=${runId}`);
    assert.equal(oracle.status, 200);
    assert.equal(oracle.body.run_id, runId);
    assert.equal(oracle.body.membership_authorization.session_kind, "old");
    return { business_run_id: runId, facts: { tier: oracle.body.membership_events.effective_tier, decision: oracle.body.membership_authorization.decision } };
  }
  const created = await request(sandbox, "/api/runs", {});
  assert.equal(created.status, 201);
  const runId = created.body.state.run_id;
  if (id === "S1-R05-release-stock") {
    assert.equal((await request(sandbox, "/api/clock/advance", { run_id: runId, seconds: 10 })).status, 200);
  }
  const purchase = await request(sandbox, "/api/purchase", { run_id: runId, user_id: "user_s1_001", idempotency_key: "fault-check" });
  if (id === "S1-R05-release-stock") {
    assert.equal(purchase.status, 201);
    const cancelled = await request(sandbox, `/api/orders/${purchase.body.order.order_id}/cancel`, { run_id: runId });
    assert.equal(cancelled.status, 200);
  }
  const query = new URLSearchParams({ run_id: runId, seed_id: "s1-100-stock", campaign_id: "campaign_s1", sku_id: "s1-synthetic-item" });
  const oracle = await request(sandbox, `/__test/oracle/flash-sale?${query}`);
  assert.equal(oracle.status, 200);
  assert.equal(oracle.body.run_id, runId);
  if (id === "S1-R05-release-stock") {
    return { business_run_id: runId, facts: { order_status: oracle.body.orders[0].status, available: oracle.body.stock_buckets.available,
      sold: oracle.body.stock_buckets.sold, last_movement: oracle.body.stock_movements.at(-1).to_bucket } };
  }
  return { business_run_id: runId, facts: { purchase_status: purchase.status, campaign: oracle.body.campaign.status,
    available: oracle.body.stock_buckets.available, orders: oracle.body.orders.length } };
}

const expectations = {
  "E1-R01-boundary": [{ subtotal_cents: 10000, discount_cents: 2000, payable_cents: 8000 }, { subtotal_cents: 10000, discount_cents: 0, payable_cents: 10000 }],
  "E1-R02-order-price": [{ quote_cents: 8000, order_cents: 8000 }, { quote_cents: 8000, order_cents: 8001 }],
  "M1-R02-old-session": [{ tier: "silver", decision: "denied" }, { tier: "silver", decision: "allowed" }],
  "S1-R01-before-start": [{ purchase_status: 409, campaign: "not_started", available: 100, orders: 0 }, { purchase_status: 201, campaign: "not_started", available: 99, orders: 1 }],
  "S1-R05-release-stock": [{ order_status: "cancelled", available: 100, sold: 0, last_movement: "available" }, { order_status: "cancelled", available: 99, sold: 1, last_movement: "sold" }],
};

test("isolated faults produce the expected independent Oracle differences", async () => {
  const controls = [];
  for (const [id, definition] of Object.entries(faultDefinitions)) {
    const results = [];
    for (const variant of ["baseline", "fault"]) {
      const sandbox = await startFaultSandbox(id, variant);
      try { results.push(await observe(id, sandbox)); }
      finally { await sandbox.stop(); }
    }
    assert.deepEqual(results[0].facts, expectations[id][0], `${id} baseline`);
    assert.deepEqual(results[1].facts, expectations[id][1], `${id} fault`);
    assert.notEqual(results[0].business_run_id, results[1].business_run_id);
    const source = await readFile(definition.file, "utf8");
    const hash = (value) => createHash("sha256").update(value).digest("hex");
    controls.push({ fault_id: id, rule_id: definition.ruleId, source_file_sha256: hash(source),
      fault_file_sha256: hash(applyFault(id, source)), baseline: results[0], fault: results[1], status: "PASS" });
  }
  const summary = { kind: "isolated_fault_controls", status: "PASS", started_from_commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    source_sha256: sourceFingerprint(), generated_at: new Date().toISOString(), controls };
  const output = "test-results/exp-02-faults";
  await mkdir(output, { recursive: true });
  await writeFile(`${output}/summary.json`, `${JSON.stringify(summary, null, 2)}\n`);
});
