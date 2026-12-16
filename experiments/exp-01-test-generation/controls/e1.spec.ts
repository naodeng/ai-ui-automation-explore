import { expect, test } from "@playwright/test";
import { newRunId, resetRun } from "../../../tests/e1/support.ts";

test("E1-R01 deterministic control checks both quotes against the ledger", async ({ request }, testInfo) => {
  const entry = await request.get("/");
  expect(entry.status()).toBe(200);
  expect(entry.headers()["content-type"]).toContain("text/html");
  const runId = newRunId();
  await resetRun(request, runId);
  const quotes = [];
  for (const [sku, subtotal, discount, payable] of [
    [null, 10_000, 2_000, 8_000], ["E1-99", 9_900, 0, 9_900],
  ] as const) {
    if (sku) expect((await request.post("/api/cart/select", { data: { run_id: runId, sku_id: sku } })).status()).toBe(200);
    const response = await request.post("/api/checkout/quote", { data: { run_id: runId, coupon_code: "C20" } });
    expect(response.status()).toBe(201);
    const quote = await response.json();
    const oracleResponse = await request.get("/__test/oracle/checkout", {
      params: { run_id: runId, seed_id: "e1-threshold", user_id: "user_e1", quote_id: quote.quote_id },
    });
    expect(oracleResponse.status()).toBe(200);
    const oracle = await oracleResponse.json();
    quotes.push(oracle);
    expect(oracle).toMatchObject({ case_id: "E1", run_id: runId, seed_id: "e1-threshold" });
    expect(oracle.quotes).toHaveLength(1);
    expect(oracle.quotes[0]).toMatchObject({ quote_id: quote.quote_id, subtotal_cents: subtotal, discount_cents: discount, payable_cents: payable });
    expect(quote).toMatchObject({ subtotal_cents: subtotal, discount_cents: discount, payable_cents: payable });
  }
  await testInfo.attach("e1-control-oracles", { body: Buffer.from(JSON.stringify(quotes)), contentType: "application/json" });
});
