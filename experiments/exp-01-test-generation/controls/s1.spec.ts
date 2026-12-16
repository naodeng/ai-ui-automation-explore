import { expect, test } from "@playwright/test";

test("S1-R01 deterministic control checks denial against the stock and order ledger", async ({ request }, testInfo) => {
  const entry = await request.get("/flash-sale");
  expect(entry.status()).toBe(200);
  expect(entry.headers()["content-type"]).toContain("text/html");
  const created = await request.post("/api/runs");
  expect(created.status()).toBe(201);
  const { state } = await created.json();
  const attempt = await request.post("/api/purchase", {
    data: { run_id: state.run_id, user_id: "user_s1_001", idempotency_key: "exp01-before-start" },
  });
  expect(attempt.status()).toBe(409);
  expect(await attempt.json()).toMatchObject({ error: "campaign_not_started" });
  const oracleResponse = await request.get("/__test/oracle/flash-sale", {
    params: { run_id: state.run_id, seed_id: "s1-100-stock", campaign_id: "campaign_s1", sku_id: "s1-synthetic-item" },
  });
  expect(oracleResponse.status()).toBe(200);
  const oracle = await oracleResponse.json();
  await testInfo.attach("s1-control-oracle", { body: Buffer.from(JSON.stringify(oracle)), contentType: "application/json" });
  expect(oracle).toMatchObject({
    case_id: "S1", run_id: state.run_id, seed_id: "s1-100-stock",
    campaign: { status: "not_started", sale_start_at: "2026-11-23T10:00:00.000Z" },
    stock_buckets: { available: 100, reserved: 0, sold: 0, pending_release: 0, released: 0 },
    orders: [], stock_movements: [],
  });
  expect(oracle.observed_at < oracle.campaign.sale_start_at).toBe(true);
});
