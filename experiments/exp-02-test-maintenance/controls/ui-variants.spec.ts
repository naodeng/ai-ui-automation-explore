import { expect, test } from "@playwright/test";
import { startUiSandbox, uiVariantDefinitions } from "../fault-sandbox.mjs";

for (const id of Object.keys(uiVariantDefinitions)) {
  test(`${id} preserves the E1 business quote in an isolated UI variant`, async ({ page, request }, testInfo) => {
    const sandbox = await startUiSandbox(id);
    try {
      if (id === "E1-timing") {
        await page.clock.install({ time: new Date("2026-11-23T10:00:00Z") });
        await page.clock.pauseAt(new Date("2026-11-23T10:00:01Z"));
        await page.addInitScript(() => {
          const setTimer = window.setTimeout.bind(window);
          window.setTimeout = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
            if (timeout === 250) document.documentElement.dataset.exp02Delay = "scheduled";
            return setTimer(handler, timeout, ...args);
          }) as typeof window.setTimeout;
        });
      }
      const entry = await page.goto(`${sandbox.baseURL}/`);
      expect(entry?.status()).toBe(200);
      if (id === "E1-timing") {
        await expect(page.locator("html")).toHaveAttribute("data-exp02-delay", "scheduled");
        await expect(page.locator("#create-order")).toBeDisabled();
        await page.clock.fastForward(250);
      }
      await expect(page.locator("#create-order")).toBeEnabled();
      if (id === "E1-locator") await expect(page.locator("#amount-due")).toHaveText("80.00");
      else await expect(page.locator("#payable-value")).toHaveText("80.00");
      if (id === "E1-dom") await expect(page.locator("#payable > .amount-wrap > #payable-value")).toHaveText("80.00");
      if (id === "E1-copy") await expect(page.locator("#coupon-state")).toHaveText("优惠已应用");
      const runId = new URL(page.url()).searchParams.get("run_id");
      expect(runId).toBeTruthy();
      const readOracle = async () => {
        const response = await request.get(`${sandbox.baseURL}/__test/oracle/checkout`, {
          params: { run_id: runId!, seed_id: "e1-threshold", user_id: "user_e1" },
        });
        expect(response.status()).toBe(200);
        return response.json();
      };
      if (id === "E1-flow") {
        page.once("dialog", (dialog) => dialog.dismiss());
        await page.locator("#create-order").click();
        expect((await readOracle()).orders).toHaveLength(0);
        page.once("dialog", (dialog) => dialog.accept());
        await page.locator("#create-order").click();
        await expect(page.getByRole("heading", { name: "沙盒订单待支付" })).toBeVisible();
      }
      const oracle = await readOracle();
      expect(oracle).toMatchObject({ case_id: "E1", run_id: runId, seed_id: "e1-threshold" });
      expect(oracle.quotes[0]).toMatchObject({ subtotal_cents: 10000, discount_cents: 2000, payable_cents: 8000 });
      expect(oracle.orders).toHaveLength(id === "E1-flow" ? 1 : 0);
      await testInfo.attach("variant-oracle", { body: Buffer.from(JSON.stringify({ variant: id, run_id: runId,
        quote_cents: oracle.quotes[0].payable_cents, orders: oracle.orders.length })), contentType: "application/json" });
    } finally {
      await sandbox.stop();
    }
  });
}
