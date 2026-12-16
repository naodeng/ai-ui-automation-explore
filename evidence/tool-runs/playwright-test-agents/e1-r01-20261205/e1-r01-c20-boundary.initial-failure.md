# Initial E1-R01 C20 boundary run

MCP tool call:

```js
mcp__playwright_test__test_run({ locations: ["tests/e1-r01-c20-boundary.spec.ts"] })
```

Result: `Running 1 test using 1 worker`; project `chromium`; 0 passed, 1 failed.

```text
✘ [id=bc07d1adeed3d3616581-ac31fae8e0c8e1335f37] [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries (5.1s)

Error: expect(locator).toHaveText(expected) failed
Locator:  getByRole('complementary', { name: '金额明细' }).locator('strong').nth(1)
Expected: "¥0.00"
Received: "− ¥0.00"
Timeout:  5000ms

Call log:
- Expect "toHaveText" ...
- 14 × locator resolved to <strong id="discount">− ¥0.00</strong>
  - unexpected value "− ¥0.00"

Source location: tests/e1-r01-c20-boundary.spec.ts:23:52
Error context: test-results/e1-r01-c20-boundary-E1-R01-6e701-proved-threshold-boundaries-chromium/error-context.md
```

This initial failure is preserved. It occurs at the displayed discount text assertion, before the test reaches the read-only Oracle response mapping.

## Verbatim initial MCP result

```text
Running 1 test using 1 worker
  ✘  1 [id=bc07d1adeed3d3616581-ac31fae8e0c8e1335f37] [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries (5.1s)
  1) [id=bc07d1adeed3d3616581-ac31fae8e0c8e1335f37] [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByRole('complementary', { name: '金额明细' }).locator('strong').nth(1)
    Expected: "¥0.00"
    Received: "− ¥0.00"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByRole('complementary', { name: '金额明细' }).locator('strong').nth(1) with timeout 5000ms
      - waiting for getByRole('complementary', { name: '金额明细' }).locator('strong').nth(1)
        14 × locator resolved to <strong id="discount">− ¥0.00</strong>
           - unexpected value "− ¥0.00"


      21 |     const summary = page.getByRole('complementary', { name: '金额明细' });
      22 |     await expect(summary.locator('strong').nth(0)).toHaveText('¥99.00');
    > 23 |     await expect(summary.locator('strong').nth(1)).toHaveText('¥0.00');
         |                                                    ^
      24 |     await expect(summary.locator('strong').nth(4)).toHaveText('¥99.00');
      25 |
      26 |     const oracleUrl =
        at /private/tmp/pw-agents-research-20261204/tests/e1-r01-c20-boundary.spec.ts:23:52

    Error Context: test-results/e1-r01-c20-boundary-E1-R01-6e701-proved-threshold-boundaries-chromium/error-context.md

  1 failed
    [id=bc07d1adeed3d3616581-ac31fae8e0c8e1335f37] [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries
```
