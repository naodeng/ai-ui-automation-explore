# E1-R01 Oracle shape observed during diagnosis

MCP tool call:

```js
mcp__playwright_test__test_run({ locations: ["tests/e1-r01-c20-boundary.spec.ts"] })
```

This diagnostic run temporarily allowed the test past its earlier display-text assertion; that temporary assertion edit has since been reverted. The run failed at the top-level Oracle expectation, with 0 passed and 1 failed.

The read-only response shown by the test runner had top-level `quotes`, `coupon_ledger`, `orders`, `run_id`, and other metadata. Each quote used integer cent fields. For the displayed 99 boundary, observed quote entries included `subtotal_cents: 9900`, `discount_cents: 0`, and `payable_cents: 9900`. For the displayed 100 boundary, entries included `subtotal_cents: 10000`, `discount_cents: 2000`, and `payable_cents: 8000`. This is consistent with the approved business expectations, but the failing assertion expects top-level dollar-valued `subtotal`, `discount`, and `payable` keys.

The selected visible discount locator was `getByRole('complementary', { name: '金额明细' }).locator('strong').nth(1)`, which resolved repeatedly to `<strong id="discount">− ¥0.00</strong>`. The initial exact-text assertion failed because it expected `¥0.00`. This is an expected-text mismatch on the specific discount element, not an over-broad locator or a wait failure.

The candidate test was restored to its initial content after this diagnosis. No business values or Oracle assertions were changed. No stale-heading test was created or run because E1 did not pass.
