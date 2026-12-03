import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PlaywrightAiFixture, type PlayWrightAiFixtureType } from "@midscene/web/playwright";
import { expect, test as base } from "@playwright/test";
import { evaluateVisualAssertion } from "./visual-outcome.ts";

const test = base.extend<PlayWrightAiFixtureType>(PlaywrightAiFixture({ cache: false }));
const baseURL = "http://127.0.0.1:4179";
const seedId = "e1-threshold";
const assertion = "At this 390 by 844 mobile viewport, the C20 coupon card and checkout amount summary are readable and their text is not clipped, overlapped, or forced outside the page layout. Judge only visible layout; do not infer whether the coupon is valid from its color or wording.";

test("P4-E1-V01: narrow-screen coupon and amount layout candidate", async ({ page, request, aiBoolean }, testInfo) => {
  if (process.env.MIDSCENE_MODEL_AUTH_MODE !== "siwc") {
    throw new Error("P4 visual calls require the approved ChatGPT subscription configuration (MIDSCENE_MODEL_AUTH_MODE=siwc)");
  }

  const runId = `e1-p4-${randomUUID()}`;
  const startedAt = new Date().toISOString();
  const token = (await readFile(resolve(".local/e1-test-control-token"), "utf8")).trim();
  const reset = await request.post(`${baseURL}/__test/reset`, {
    data: { case_id: "E1", run_id: runId, seed_id: seedId },
    headers: { "x-control-token": token },
  });
  expect(reset.ok(), `reset failed: HTTP ${reset.status()}`).toBeTruthy();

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

  await page.goto(`/?run_id=${encodeURIComponent(runId)}`);
  await expect(page.getByRole("heading", { name: "确认订单" })).toBeVisible();
  const quoteResponsePromise = page.waitForResponse((response) =>
    new URL(response.url()).pathname === "/api/checkout/quote" && response.request().method() === "POST",
  );
  await page.getByLabel("选择购物车金额").selectOption("E1-99");
  const quoteResponse = await quoteResponsePromise;
  expect(quoteResponse.ok()).toBeTruthy();
  const quote = await quoteResponse.json() as { quote_id: string };

  const oracleResponse = await request.get(`${baseURL}/__test/oracle/checkout`, {
    params: { run_id: runId, seed_id: seedId, user_id: "user_e1" },
  });
  expect(oracleResponse.ok()).toBeTruthy();
  const oracle = await oracleResponse.json() as {
    coupon: { status: string };
    orders: unknown[];
    quotes: Array<{ quote_id: string; subtotal_cents: number; discount_cents: number; payable_cents: number }>;
  };
  const oracleQuote = oracle.quotes.find((item) => item.quote_id === quote.quote_id);
  expect(oracleQuote).toMatchObject({ subtotal_cents: 9_900, discount_cents: 0, payable_cents: 9_900 });
  expect(oracle.coupon.status).toBe("available");
  expect(oracle.orders).toHaveLength(0);
  await expect(page.locator("#payable-value")).toHaveText("99.00");

  const viewport = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight, scrollWidth: document.documentElement.scrollWidth }));
  expect(viewport).toEqual({ width: 390, height: 844, scrollWidth: 390 });
  const viewportScreenshotPath = testInfo.outputPath("e1-99-mobile-viewport-evidence.png");
  await page.screenshot({ path: viewportScreenshotPath, fullPage: false, type: "png" });
  const viewportScreenshotHash = createHash("sha256").update(await readFile(viewportScreenshotPath)).digest("hex");
  const fullPageScreenshotPath = testInfo.outputPath("e1-99-mobile-full-page-context.png");
  await page.screenshot({ path: fullPageScreenshotPath, fullPage: true, type: "png" });
  const fullPageScreenshotHash = createHash("sha256").update(await readFile(fullPageScreenshotPath)).digest("hex");

  const visualEvaluation = await evaluateVisualAssertion((options) => aiBoolean(assertion, options));

  const postOracleResponse = await request.get(`${baseURL}/__test/oracle/checkout`, {
    params: { run_id: runId, seed_id: seedId, user_id: "user_e1" },
  });
  expect(postOracleResponse.ok()).toBeTruthy();
  const postOracle = await postOracleResponse.json() as { coupon: { status: string }; orders: unknown[] };
  expect(postOracle.coupon.status).toBe("available");
  expect(postOracle.orders).toHaveLength(0);
  expect(blockedExternalPageRequests).toEqual([]);

  const summaryPath = testInfo.outputPath("p4-run-summary.json");
  await mkdir(resolve(summaryPath, ".."), { recursive: true });
  await writeFile(summaryPath, `${JSON.stringify({
    run_id: runId,
    case_id: "E1",
    rule_id: "E1-R01",
    seed_id: seedId,
    viewport: { width: 390, height: 844 },
    model: process.env.MIDSCENE_MODEL_NAME ?? "unknown",
    midscene_web: "1.18.3",
    viewport_screenshot_evidence: {
      path: viewportScreenshotPath,
      sha256: viewportScreenshotHash,
      pixel_width: viewport.width,
      pixel_height: viewport.height,
      captured_before_inference: true,
    },
    model_input_screenshot_source: "Midscene current viewport screenshot; exact image is embedded in the execution report.",
    full_page_context_screenshot: {
      path: fullPageScreenshotPath,
      sha256: fullPageScreenshotHash,
      pixel_width: 390,
      pixel_height: 1131,
      sent_to_model: false,
    },
    assertion,
    dom_included: false,
    visual_outcome: visualEvaluation.outcome,
    inference_status: visualEvaluation.status,
    oracle: { quote_id: quote.quote_id, subtotal_cents: oracleQuote?.subtotal_cents, discount_cents: oracleQuote?.discount_cents, payable_cents: oracleQuote?.payable_cents },
    after_model_oracle: { coupon_status: postOracle.coupon.status, orders: postOracle.orders.length },
    blocked_external_page_requests: blockedExternalPageRequests,
    started_at: startedAt,
    ended_at: new Date().toISOString(),
  }, null, 2)}\n`);

  if (visualEvaluation.status === "ERROR") throw visualEvaluation.error;
});
