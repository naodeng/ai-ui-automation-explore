# Playwright Healer run log

## Boundary test

`mcp__playwright_test__test_run({locations:["tests/e1-r01-c20-boundary.spec.ts"]})`

```text
Running 1 test using 1 worker
✓ [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries (927ms)
1 passed (1.7s)
```

`mcp__playwright_test__test_debug({test:{id:"bc07d1adeed3d3616581-ac31fae8e0c8e1335f37",title:"E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries"}})`

```text
Running 1 test using 1 worker
✓ [project=chromium] › tests/e1-r01-c20-boundary.spec.ts:6:3 › E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries (169ms)
1 passed (747ms)
```

The live boundary run and debug run both passed. No edit to the boundary test was made because there was no current failure. The initial failure records mentioned by the user remain untouched; their differing results cannot be reconciled from the allowed tool outputs, which expose no contents or timestamps for those evidence files.

## Stale-heading repro

`mcp__playwright_test__generator_setup_page({plan:"Inspect the initial local E1 synthetic checkout page from the seed only. Do not interact with order controls or navigate elsewhere; observe the visible page heading so an intentionally stale heading locator can be tested.",seedFile:"tests/seed.spec.ts",project:"chromium"})` set up the page from `tests/seed.spec.ts` using project `chromium`. It reported:

```text
Page URL: http://127.0.0.1:4179/?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2
Page Title: E1 本地沙盒 Demo · AI UI Automation Explore
Visible level-1 heading: 确认订单
```

`mcp__playwright_test__generator_read_log({})` returned the seed source showing its `page.context().route('**/*', ...)` allowlist for `http://127.0.0.1:4179`, then `page.goto('/?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2')`, and a visible `确认订单` heading assertion. The candidate used that same local run ID.

`mcp__playwright_test__generator_write_test({fileName:"tests/healer-stale-heading.spec.ts",code:<candidate>})` returned `Test written to tests/healer-stale-heading.spec.ts`. An attempt to write the preservation copy to `evidence/healer-stale-heading-before.spec.ts` through this generator tool returned `Error: Test file did not match any of the test dirs: tests`; the identical before copy was then saved with `apply_patch` inside the authorized temp project.

The generated test and original copy are `tests/healer-stale-heading.spec.ts` and `evidence/healer-stale-heading-before.spec.ts`. The initial test run was limited to the test file:

```text
mcp__playwright_test__test_run({locations:["tests/healer-stale-heading.spec.ts"]})
Running 1 test using 1 worker
✘ [project=chromium] › tests/healer-stale-heading.spec.ts:3:1 › Healer updates the stale E1 heading locator (5.1s)
Error: expect(locator).toBeVisible() failed
Locator: getByRole('heading', { name: '订单确认', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found
1 failed
```

Diagnosis: the seeded page heading is `确认订单`, while the isolated candidate used the stale `订单确认` accessible name. Only that locator's accessible name was changed. The final one-file run was:

```text
mcp__playwright_test__test_run({locations:["tests/healer-stale-heading.spec.ts"]})
Running 1 test using 1 worker
✓ [project=chromium] › tests/healer-stale-heading.spec.ts:3:1 › Healer updates the stale E1 heading locator (82ms)
1 passed (642ms)
```

Before/after source and the one-line diff are preserved in `evidence/healer-stale-heading-before.spec.ts`, `evidence/healer-stale-heading-after.spec.ts`, and `evidence/healer-stale-heading.diff`.

## Scope and Oracle state

The only test runs were the boundary file (run and debug) and the isolated stale-heading file (failing repro and passing rerun). The full suite was not run. No order controls, payment, cancellation, `/orders`, other hosts, shell, direct network, upload, or page evaluation were used. The seed and stale-heading test were confined to `127.0.0.1:4179` and the same `e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2` run ID.

Oracle state: `NOT_INSPECTED`. No Oracle/state tool is exposed in the available MCP tool inventory, so the state cannot be independently verified. This work performed no order creation, payment, or cancellation.

Limitations: the current boundary test passed, but the allowed Playwright MCP surface did not expose the boundary source or preserved initial failure-record contents. Therefore the exact boundary assertions and the historical/current discrepancy could not be independently inspected; no boundary edits were made.
