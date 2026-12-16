import { expect, test } from "@playwright/test";

test("M1-R02 deterministic control checks the old session against membership facts", async ({ request }, testInfo) => {
  const entry = await request.get("/");
  expect(entry.status()).toBe(200);
  expect(entry.headers()["content-type"]).toContain("text/html");
  const response = await request.post("/api/scenarios/run", { data: { scenario_id: "gold_to_silver" } });
  expect(response.status()).toBe(201);
  const { state } = await response.json();
  expect(state).toMatchObject({ seed_id: "m1-gold-to-silver", tier: "silver", old_session_available: true });
  const authorization = await request.get("/api/authorization", { params: { run_id: state.run_id, session_kind: "old" } });
  expect(authorization.status()).toBe(200);
  expect(await authorization.json()).toMatchObject({ rule_id: "M1-R02", session_kind: "old", decision: "denied" });
  const oracleResponse = await request.get("/api/oracle", { params: { run_id: state.run_id } });
  expect(oracleResponse.status()).toBe(200);
  const oracle = await oracleResponse.json();
  await testInfo.attach("m1-control-oracle", { body: Buffer.from(JSON.stringify(oracle)), contentType: "application/json" });
  expect(oracle).toMatchObject({
    case_id: "M1", run_id: state.run_id, seed_id: "m1-gold-to-silver",
    membership_events: { effective_tier: "silver", current_event_version: 6 },
    membership_authorization: { rule_id: "M1-R02", session_kind: "old", decision: "denied", effective_tier: "silver" },
  });
});
