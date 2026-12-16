// spec: specs/e1-r01-c20-boundary.md
// seed: tests/seed.spec.ts
import { expect, test } from '@playwright/test';

test.describe('E1-R01 C20 threshold boundary', () => {
  test('C20 matches the two approved threshold boundaries', async ({ page }) => {
    // 1. Open the seeded local E1 page and inspect the subtotal 99 boundary.
    await page.context().route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.protocol === 'http:' && url.hostname === '127.0.0.1' && url.port === '4179') {
        await route.continue();
      } else {
        await route.abort();
      }
    });
    await page.goto('http://127.0.0.1:4179/?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2');

    await page.getByRole('combobox', { name: '选择购物车金额' }).selectOption({
      label: '低于优惠门槛 · ¥99.00',
    });
    const summary = page.getByRole('complementary', { name: '金额明细' });
    await expect(summary.locator('strong').nth(0)).toHaveText('¥99.00');
    await expect(summary.locator('strong').nth(1)).toHaveText('− ¥0.00');
    await expect(summary.locator('strong').nth(4)).toHaveText('¥99.00');

    const oracleUrl =
      'http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2&seed_id=e1-threshold&user_id=user_e1';
    const oracle99Response = await page.request.get(oracleUrl);
    expect(oracle99Response.ok()).toBeTruthy();
    const oracle99 = await oracle99Response.json();
    const quote99 = oracle99.quotes.find(
      (quote: { subtotal_cents: number }) => quote.subtotal_cents === 9900,
    );
    expect(quote99).toBeDefined();
    expect(quote99).toMatchObject({
      subtotal_cents: 9900,
      discount_cents: 0,
      payable_cents: 9900,
    });

    // 2. Inspect the subtotal 100 boundary and compare it with the read-only Oracle.
    await page.getByRole('combobox', { name: '选择购物车金额' }).selectOption({
      label: '达到优惠门槛 · ¥100.00',
    });
    await expect(summary.locator('strong').nth(0)).toHaveText('¥100.00');
    await expect(summary.locator('strong').nth(1)).toHaveText('− ¥20.00');
    await expect(summary.locator('strong').nth(4)).toHaveText('¥80.00');
    await expect(page.getByText('已应用', { exact: true })).toBeVisible();

    const oracle100Response = await page.request.get(oracleUrl);
    expect(oracle100Response.ok()).toBeTruthy();
    const oracle100 = await oracle100Response.json();
    const quote100 = oracle100.quotes.find(
      (quote: { subtotal_cents: number }) => quote.subtotal_cents === 10000,
    );
    expect(quote100).toBeDefined();
    expect(quote100).toMatchObject({
      subtotal_cents: 10000,
      discount_cents: 2000,
      payable_cents: 8000,
    });
  });
});
