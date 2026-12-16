import { expect, test } from '@playwright/test';

test('Healer updates the stale E1 heading locator', async ({ page }) => {
  await page.context().route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.protocol === 'http:' && url.hostname === '127.0.0.1' && url.port === '4179') {
      await route.continue();
    } else {
      await route.abort();
    }
  });
  await page.goto('/?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2');
  await expect(page.getByRole('heading', { name: '确认订单', exact: true })).toBeVisible();
});
