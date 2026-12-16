import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PlaywrightAiFixture, type PlayWrightAiFixtureType } from "@midscene/web/playwright";
import { expect, test as base } from "@playwright/test";
import { evaluateVisualAssertion } from "./visual-outcome.ts";

const test = base.extend<PlayWrightAiFixtureType>(PlaywrightAiFixture({ cache: false }));
const baseURL = "http://127.0.0.1:4180";
const assertion =
  "On this synthetic membership page, is the effective Silver tier and the denied Gold-only authorization outcome clearly readable in the visible Oracle card, without clipping or overlap? Judge only the visible presentation; do not infer whether server authorization is correct.";

test("P4-M1-R02-V01: old session downgrade denial is readable", async ({ page, request, aiBoolean }, testInfo) => {
  if (process.env.MIDSCENE_MODEL_AUTH_MODE !== "siwc") {
    throw new Error("P4 visual calls require the approved ChatGPT subscription configuration (MIDSCENE_MODEL_AUTH_MODE=siwc)");
  }
  const startedAt = new Date().toISOString();

  const blockedExternalPageRequests: string[] = [];
  await page.route("**/*", async (route) => {
    const requestUrl = route.request().url();
    if (new URL(requestUrl).origin !== baseURL) {
      blockedExternalPageRequests.push(requestUrl);
      await route.abort();
      return;
    }
    await route.continue();
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "会员生命周期验证台" })).toBeVisible();
  await expect(page.locator("#footer-run-id")).not.toHaveText("—");
  const initialRunId = await page.locator("#footer-run-id").innerText();
  const initialStateResponse = await request.get(`/api/state?run_id=${encodeURIComponent(initialRunId)}`);
  expect(initialStateResponse.ok()).toBeTruthy();
  const initial = await initialStateResponse.json();
  expect(initial.state).toMatchObject({
    case_id: "M1",
    seed_id: "m1-gold-to-silver",
    tier: "gold",
    event_version: 5,
    old_session_available: true,
  });
  expect(initial.oracle.membership_authorization).toEqual({ status: "not_observed" });
  expect(initial.oracle.entitlement_ledger.historical_coupon).toMatchObject({
    claimed: true,
    current_status: "valid_at_seed",
  });

  const scenarioResponsePromise = page.waitForResponse((response) =>
    new URL(response.url()).pathname === "/api/scenarios/run" && response.request().method() === "POST",
  );
  await page.locator('[data-scenario="gold_to_silver"]').click();
  const scenarioResponse = await scenarioResponsePromise;
  expect(scenarioResponse.status()).toBe(201);
  await expect(page.locator("#member-tier")).toHaveText("Silver");
  await expect(page.locator("#old-session")).toHaveText("可用");
  await expect(page.locator("#oracle-tier")).toHaveText("Silver");
  await expect(page.locator("#oracle-authorization")).toHaveText("拒绝 · 合成观察");
  await expect(page.locator("#check-r02")).toContainText("拒绝");

  const scenarioRunId = await page.locator("#footer-run-id").innerText();
  expect(scenarioRunId).not.toBe(initialRunId);
  const oracleResponse = await request.get(`/api/state?run_id=${encodeURIComponent(scenarioRunId)}`);
  expect(oracleResponse.ok()).toBeTruthy();
  const oracleBeforeInference = await oracleResponse.json();
  expect(oracleBeforeInference.state).toMatchObject({
    scenario_id: "gold_to_silver",
    tier: "silver",
    event_version: 6,
    old_session_available: true,
  });
  expect(oracleBeforeInference.oracle.membership_authorization).toMatchObject({
    rule_id: "M1-R02",
    resource: "gold-only purchase",
    session_kind: "old",
    decision: "denied",
    effective_tier: "silver",
    event_version: 6,
  });
  expect(oracleBeforeInference.oracle.entitlement_ledger.historical_coupon).toMatchObject({
    claimed: true,
    current_status: "valid_at_seed",
  });

  await page.locator("#oracle-authorization").scrollIntoViewIfNeeded();
  await expect(page.locator("#oracle-tier")).toBeVisible();
  await expect(page.locator("#oracle-authorization")).toBeVisible();
  const viewport = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(viewport).toEqual({ width: 390, height: 844, scrollWidth: 390 });

  const fullPageScreenshotPath = testInfo.outputPath("m1-r02-full-page-context.png");
  await page.screenshot({ path: fullPageScreenshotPath, fullPage: true, type: "png" });
  const viewportScreenshotPath = testInfo.outputPath("m1-r02-oracle-viewport.png");
  await page.screenshot({ path: viewportScreenshotPath, fullPage: false, type: "png" });
  const viewportScreenshotHash = createHash("sha256")
    .update(await readFile(viewportScreenshotPath))
    .digest("hex");

  const visualEvaluation = await evaluateVisualAssertion((options) => aiBoolean(assertion, options));

  const postInferenceResponse = await request.get(`/api/state?run_id=${encodeURIComponent(scenarioRunId)}`);
  expect(postInferenceResponse.ok()).toBeTruthy();
  const oracleAfterInference = await postInferenceResponse.json();
  expect(oracleAfterInference.oracle).toEqual(oracleBeforeInference.oracle);
  expect(oracleAfterInference.state).toMatchObject({ tier: "silver", event_version: 6, old_session_available: true });
  expect(blockedExternalPageRequests).toEqual([]);

  const summaryPath = testInfo.outputPath("m1-r02-visual-summary.json");
  await mkdir(resolve(summaryPath, ".."), { recursive: true });
  await writeFile(summaryPath, `${JSON.stringify({
    case_id: "M1",
    rule_id: "M1-R02",
    seed_id: "m1-gold-to-silver",
    initial_run_id: initialRunId,
    scenario_run_id: scenarioRunId,
    model: process.env.MIDSCENE_MODEL_NAME ?? "unknown",
    model_family: process.env.MIDSCENE_MODEL_FAMILY ?? "unknown",
    midscene_web: "1.18.3",
    viewport,
    screenshot: {
      path: viewportScreenshotPath,
      sha256: viewportScreenshotHash,
      dom_included: false,
      source: "Midscene current viewport screenshot; exact input is embedded in the execution report.",
    },
    full_page_context_screenshot: { path: fullPageScreenshotPath, sent_to_model: false },
    assertion,
    visual_outcome: visualEvaluation.outcome,
    inference_status: visualEvaluation.status,
    oracle_before_scenario: {
      membership_authorization: initial.oracle.membership_authorization,
      entitlement_ledger: initial.oracle.entitlement_ledger,
    },
    oracle_before_inference: oracleBeforeInference.oracle,
    oracle_after_inference: oracleAfterInference.oracle,
    blocked_external_page_requests: blockedExternalPageRequests,
    provider_http_attempts: "not independently instrumented; Midscene may retry",
    started_at: startedAt,
    ended_at: new Date().toISOString(),
  }, null, 2)}\n`);

  if (visualEvaluation.status === "ERROR") throw visualEvaluation.error;
});
