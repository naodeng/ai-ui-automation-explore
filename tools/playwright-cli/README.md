# Playwright CLI + Skill

**Status: official research, local command discovery, and the approved E1 CLI workflow are complete. The article remains `draft / unverified`.**

- Article depth: full
- Primary case: E1
- Research checked: 2026-12-01
- Official repository: https://github.com/microsoft/playwright-cli
- Article draft: [`content/blog/drafts/tools/02-playwright-cli.md`](../../content/blog/drafts/tools/02-playwright-cli.md)

## Verified package and local environment

| Item | Finding |
|---|---|
| Standalone package | The official release page showed `v0.1.25` as latest on 2026-12-01; package metadata listed Apache-2.0 and Node.js `>=20`. |
| Local CLI | The project already has `@playwright/test@1.65.1`. The run reused the installed Playwright CLI subcommand without installing the standalone package or changing dependencies. |
| Runtime | Node.js `v26.13.1`; npm `11.20.0`. |
| Skill installation | NOT RUN. No Skill files were installed in the repository or user home. |
| Browser | PASS. CLI drove bundled headless Chromium against the synthetic E1 Demo on `127.0.0.1:4179`. |
| Telemetry/update behavior | UNVERIFIED. Official release notes mention a standalone package update check; that does not establish network behavior for every runtime path. |

Commands run locally (exit code 0):

```text
npx --no-install playwright --version
  Version 1.65.1
npx --no-install playwright cli --help
  Printed CLI command reference
npx --no-install playwright cli screenshot --help
npx --no-install playwright cli select --help
npx --no-install playwright cli close --help
```

## Capabilities and boundaries

The CLI provides navigation, snapshots, element actions, screenshots, request inspection, traces, and session management. The runs here used headless named sessions with in-memory browser state. CLI commands can also evaluate page JavaScript or run arbitrary Playwright code. Treat page content and tool output as untrusted; origin allow/block settings are convenience guardrails, not a system security boundary. These experiments did not attach to a user's Chrome profile, persist authentication state, or navigate to external targets.

## E1-R01 — quote threshold smoke

Run ID: `e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71`. The browser and read-only Oracle agreed on both sides of the approved threshold:

| Basket | UI result | Oracle (subtotal / discount / payable, cents) | Result |
|---|---|---|---|
| ¥100 | C20 discount ¥20; payable ¥80 | 10000 / 2000 / 8000 | PASS |
| ¥99 | No discount; payable ¥99 | 9900 / 0 / 9900 | PASS |

Evidence includes screenshots, snapshots, request/response output, Oracle JSON, and the run record in [`evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/`](../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/). The first run exposed an undeclared favicon and a 404; the page added a local empty favicon declaration, the regression check passed, and the follow-up CLI console was clean. See the [initial failure](../../evidence/tool-runs/playwright-cli/e1-pwcli-f2487b83-cea0-4c06-9999-2bd85c3644c3/).

## E1-R02–R04 — order, idempotency, and coupon lifecycle

Two additional local runs completed the approved workflow:

- Deep run: `e1-pwcli-followup-20261201`. Replayed an identical create-order request, cancelled the first order, reused C20 for a second order, simulated payment, and checked invalid state transitions and duplicate requests.
- Clean visual run: `e1-pwcli-visual-20261201`. Captured readable screenshots for quote, pending order, cancellation, and simulated payment. The positive UI flow had zero console errors.

Both runs used seed `e1-threshold`, fake clock `2026-11-23T10:00:00Z`, local synthetic data, and bundled headless Chromium. Both orders had 8000 cents payable. The first ended cancelled and released C20; the second ended `sandbox_paid` and consumed the coupon in the synthetic ledger. The final ledger showed two discounts, two reservations, one cancellation release, and one simulated redemption. Replaying the original request returned the original order; order count remained two.

The deep run intentionally tested two invalid transitions. Both returned the expected HTTP 409, and Chromium logged two “Failed to load resource” messages for those negative API calls. The clean positive UI run had zero console errors. This difference is documented rather than treating expected negative-case messages as silent.

Evidence:

- [`e1-pwcli-followup-20261201/`](../../evidence/tool-runs/playwright-cli/e1-pwcli-followup-20261201/) — request/response bodies, snapshots, Oracle states, reset comparison, session isolation, action recording, raw trace/network artifacts, and expected 409 messages.
- [`e1-pwcli-visual-20261201/`](../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/) — four clean screenshots, request/response bodies, final Oracle, replay assertion, command log, and zero-error console record.

### Session and reset

- Named in-memory CLI sessions were isolated: the second session got its own Run ID, empty localStorage, and fresh C20 state; the original session retained its prior state.
- With the standard `npm run dev` server, two `npm run demo:reset` executions returned the same initial-state checksum; the Oracle showed no quotes, orders, or events and C20 available.
- Test-mode reset support now uses the explicit `npm run demo:reset -- --test-mode` flag to select `.local/e1-test-control-token`; default reset still reads `.local/e1-control-token`, with no implicit fallback. A unit regression and a real synthetic E1 run verified two successful resets with the same checksum and an empty Oracle. Before/after logs are in [the mismatch and fix note](../../evidence/tool-runs/playwright-cli/e1-pwcli-followup-20261201/test-mode-reset-mismatch.md).

### Trace and action recording

CLI action recording emitted:

```ts
await page.getByRole('button', { name: '创建沙盒订单' }).click();
```

This is a locator hint, not a maintained test. Raw trace/network/stacks files were captured. Trace Viewer import/playback and converting the action into a stable Playwright Test were **NOT RUN**.

## Safety and evaluation boundaries

The experiments used only resettable localhost synthetic data. There was no real account, real payment, fulfillment, production coupon, external navigation, or screenshot upload. The run does not establish:

- autonomous exploratory-agent capability;
- stable Playwright Test conversion, three-repeat stability, or CI support;
- Playwright MCP comparison;
- M1 or S1 capability using this CLI;
- visual-provider / P4 evaluation;
- Trace Viewer playback;
- authentication strategy for real accounts;
- telemetry absence.

Do not treat the separate Playwright Test baseline as Playwright CLI evidence.

## Next step

Keep the article at `draft / unverified` until Technical, QA, and Editorial Review. The current evidence is sufficient for those reviews of the E1 CLI article. Any stable-test conversion, CI run, MCP comparison, P4 provider evaluation, or P5 agent exploration is a separate experiment with its own authorization and evidence.
